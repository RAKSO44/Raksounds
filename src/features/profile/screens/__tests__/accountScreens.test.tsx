import { ReactElement, ReactNode, useEffect } from 'react';
import { act, fireEvent, render, screen, userEvent, waitFor } from '@testing-library/react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import type { IAccountService, Profile } from '@/domain/account';
import { totalXp } from '@/domain/experience';
import type { IProgressSyncService } from '@/domain/sync';
import { useAccountStore } from '@/shared/account';
import { recordActivity, useExperienceStore } from '@/shared/experience';
import { useLessonProgressStore } from '@/shared/lesson-progress';
import { hasPendingPractice } from '@/shared/sync';
import { recordScaleNote, storedUsage } from '@/shared/usage';
import { ThemeProvider } from '@/shared/theme';

import { ConfirmEmailScreen } from '../ConfirmEmailScreen';
import { EditProfileScreen } from '../EditProfileScreen';
import { ProfileScreen } from '../ProfileScreen';
import { RecoverPasswordScreen } from '../RecoverPasswordScreen';
import { SignInScreen } from '../SignInScreen';
import { SignUpScreen } from '../SignUpScreen';

const mockRouter = {
  push: jest.fn(),
  back: jest.fn(),
  replace: jest.fn(),
  dismissTo: jest.fn(),
};
const mockUseEffect = useEffect;
jest.mock('expo-router', () => ({
  useFocusEffect: (effect: () => void) => mockUseEffect(effect, [effect]),
  useRouter: () => mockRouter,
  useNavigation: () => ({ isFocused: () => true }),
  Redirect: () => null,
}));

jest.mock('@/infrastructure/supabase/accountService', () => {
  const done = () => jest.fn().mockResolvedValue({ ok: true, value: null });
  return {
    accountService: {
      register: done(),
      confirmEmail: done(),
      resendCode: done(),
      signIn: done(),
      sendRecoveryCode: done(),
      resetPassword: done(),
      loadProfile: jest.fn(),
      changeUsername: done(),
      saveDetails: done(),
      signOut: jest.fn().mockResolvedValue(undefined),
    },
  };
});
const { accountService: service } = jest.requireMock<{
  accountService: jest.Mocked<IAccountService>;
}>('@/infrastructure/supabase/accountService');

jest.mock('@/infrastructure/supabase/progressSyncService', () => ({
  progressSyncService: { upload: jest.fn(), download: jest.fn(), scores: jest.fn() },
}));
const { progressSyncService: sync } = jest.requireMock<{
  progressSyncService: jest.Mocked<IProgressSyncService>;
}>('@/infrastructure/supabase/progressSyncService');

const ANA: Profile = {
  userId: 'ana-id',
  email: 'ana@x.com',
  username: 'ana',
  firstName: 'Ana',
  lastName: '',
  instruments: ['Voz'],
};

function Providers({ children }: { children: ReactNode }) {
  return (
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 320, height: 640 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <ThemeProvider>{children}</ThemeProvider>
    </SafeAreaProvider>
  );
}
const show = (element: ReactElement) => render(element, { wrapper: Providers });
const write = (label: string, text: string) =>
  fireEvent.changeText(screen.getByLabelText(label), text);
const press = (name: string) => userEvent.press(screen.getByRole('button', { name }));
const profile = () => useAccountStore.getState().profile;

beforeEach(() => {
  jest.clearAllMocks();
  service.loadProfile.mockResolvedValue({ ok: true, value: ANA });
  useAccountStore.setState({ profile: null, pendingEmail: null, progressOfferAnswered: false });
});

describe('Perfil', () => {
  it('sin sesión ofrece entrar, crear cuenta y recuperar, y no llama al servidor', async () => {
    await show(<ProfileScreen />);
    await press('Crear cuenta');
    expect(mockRouter.push).toHaveBeenCalledWith('/account/sign-up');
    expect(screen.getByText('Iniciar sesión')).toBeOnTheScreen();
    expect(screen.getByText('Olvidé mi contraseña')).toBeOnTheScreen();
    expect(service.loadProfile).not.toHaveBeenCalled();
  });

  it('sin internet sigue mostrando el perfil guardado', async () => {
    useAccountStore.setState({ profile: ANA });
    service.loadProfile.mockResolvedValue({ ok: false, problem: 'offline' });
    await show(<ProfileScreen />);
    expect(screen.getByText('ana')).toBeOnTheScreen();
    expect(profile()).toEqual(ANA);
  });

  it('la cabecera lleva el nombre y abre Editar perfil; sin sesión dice Perfil', async () => {
    const view = await show(<ProfileScreen />);
    expect(screen.getByText('Perfil')).toBeOnTheScreen();
    expect(screen.queryByRole('button', { name: 'Editar perfil' })).toBeNull();
    await view.unmount();

    useAccountStore.setState({ profile: ANA });
    await show(<ProfileScreen />);
    expect(screen.queryByText('Perfil')).toBeNull();
    await press('Editar perfil');
    expect(mockRouter.push).toHaveBeenCalledWith('/account/edit');
  });

  it('sin nombre, la cabecera dice Mi perfil y no el nombre de usuario', async () => {
    const unnamed = { ...ANA, firstName: '' };
    useAccountStore.setState({ profile: unnamed });
    service.loadProfile.mockResolvedValue({ ok: true, value: unnamed });
    await show(<ProfileScreen />);
    expect(screen.getByText('Mi perfil')).toBeOnTheScreen();
  });

  it('sin sesión, tocar la cabecera saca un globo y otro toque lo quita', async () => {
    await show(<ProfileScreen />);
    const tip = { name: 'Inicia sesión Cerrar' };
    expect(screen.queryByRole('button', tip)).toBeNull();
    await press('Perfil');
    expect(screen.getByRole('button', tip)).toBeOnTheScreen();
    await press('Perfil');
    expect(screen.queryByRole('button', tip)).toBeNull();
  });

  it('si el servidor ya no reconoce la sesión, vuelve a pedir entrar', async () => {
    useAccountStore.setState({ profile: ANA });
    service.loadProfile.mockResolvedValue({ ok: false, problem: 'session-ended' });
    await show(<ProfileScreen />);
    expect(await screen.findByText('Iniciar sesión')).toBeOnTheScreen();
  });
});

describe('Iniciar sesión', () => {
  it('entra y vuelve a Perfil', async () => {
    await show(<SignInScreen />);
    await write('Correo o nombre de usuario', 'ana');
    await write('Contraseña', 'correcta1');
    await press('Entrar');
    expect(service.signIn).toHaveBeenCalledWith('ana', 'correcta1');
    await waitFor(() => expect(mockRouter.dismissTo).toHaveBeenCalledWith('/profile'));
    expect(profile()).toEqual(ANA);
  });

  it('en pausa dice cuánto falta y no deja insistir con esa cuenta', async () => {
    service.signIn.mockResolvedValueOnce({ ok: false, problem: 'paused', waitSeconds: 300 });
    await show(<SignInScreen />);
    await write('Correo o nombre de usuario', 'ana');
    await write('Contraseña', 'mala');
    await press('Entrar');
    expect(await screen.findByText(/Vuelve a probar en (5:00|4:59)/)).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'Entrar' })).toBeDisabled();
    await write('Correo o nombre de usuario', 'beto');
    expect(screen.getByRole('button', { name: 'Entrar' })).toBeEnabled();
  });

  it('si falta confirmar el correo, manda otro código y lleva a escribirlo', async () => {
    service.signIn.mockResolvedValueOnce({
      ok: false,
      problem: 'unconfirmed',
      email: 'ana@x.com',
    });
    await show(<SignInScreen />);
    await write('Correo o nombre de usuario', 'ana');
    await write('Contraseña', 'correcta1');
    await press('Entrar');
    await waitFor(() => expect(mockRouter.replace).toHaveBeenCalledWith('/account/confirm'));
    expect(service.resendCode).toHaveBeenCalledWith('ana@x.com');
    expect(useAccountStore.getState().pendingEmail).toBe('ana@x.com');
  });

  it('el ojo muestra y oculta la contraseña', async () => {
    await show(<SignInScreen />);
    expect(screen.getByLabelText('Contraseña').props.secureTextEntry).toBe(true);
    await press('Ver contraseña');
    expect(screen.getByLabelText('Contraseña').props.secureTextEntry).toBe(false);
  });
});

describe('Crear cuenta', () => {
  it('el enlace abre la política dentro de la app sin marcar la casilla', async () => {
    await show(<SignUpScreen />);
    await userEvent.press(screen.getByText('política de privacidad'));
    expect(mockRouter.push).toHaveBeenCalledWith('/privacidad');
    expect(
      screen.getByRole('checkbox', { name: 'Acepto la política de privacidad' }),
    ).not.toBeChecked();
  });

  it('no envía nada hasta que todo es válido, y dice qué falta', async () => {
    await show(<SignUpScreen />);
    await write('Nombre de usuario', 'josé');
    await press('Crear cuenta');
    expect(screen.getByText('Escribe un correo válido.')).toBeOnTheScreen();
    expect(
      screen.getByText('Solo letras sin tilde, números, punto y guion bajo.'),
    ).toBeOnTheScreen();
    expect(screen.getByText('Debes aceptar la política de privacidad.')).toBeOnTheScreen();
    expect(service.register).not.toHaveBeenCalled();
  });

  it('avisa mientras lo escrito no vale y deja de avisar al cumplirlo', async () => {
    await show(<SignUpScreen />);
    const tooShort = 'Debe tener al menos 6 caracteres.';
    expect(screen.queryByText(tooShort)).toBeNull();
    await write('Contraseña', 'abc');
    expect(screen.getByText(tooShort)).toBeOnTheScreen();
    await write('Contraseña', 'abcdef');
    expect(screen.queryByText(tooShort)).toBeNull();
  });

  it('registra y pasa a pedir el código', async () => {
    await show(<SignUpScreen />);
    await write('Correo', ' Ana@X.com ');
    await write('Nombre de usuario', 'ana');
    await write('Contraseña', 'segura123');
    await userEvent.press(
      screen.getByRole('checkbox', { name: 'Acepto la política de privacidad' }),
    );
    await press('Crear cuenta');
    expect(service.register).toHaveBeenCalledWith({
      email: 'ana@x.com',
      username: 'ana',
      password: 'segura123',
      acceptsPolicy: true,
    });
    await waitFor(() => expect(mockRouter.replace).toHaveBeenCalledWith('/account/confirm'));
  });
});

it('confirmar el correo inicia sesión y ofrece completar el perfil', async () => {
  useAccountStore.setState({ pendingEmail: 'ana@x.com' });
  await show(<ConfirmEmailScreen />);
  await write('Código', '123456');
  await press('Confirmar');
  await waitFor(() => expect(mockRouter.replace).toHaveBeenCalledWith('/account/edit'));
  expect(useAccountStore.getState()).toMatchObject({ profile: ANA, pendingEmail: null });
});

it('recuperar: correo, código con contraseña nueva, y a entrar', async () => {
  await show(<RecoverPasswordScreen />);
  await write('Correo', 'ana@x.com');
  await press('Enviar código');
  await write('Código', '123456');
  await write('Contraseña nueva', 'segura123');
  await press('Guardar contraseña');
  expect(service.resetPassword).toHaveBeenCalledWith('ana@x.com', '123456', 'segura123');
  expect(await screen.findByText(/ya puedes entrar/)).toBeOnTheScreen();
});

describe('Editar perfil', () => {
  beforeEach(() => useAccountStore.setState({ profile: ANA }));

  it('sin cambios no hay nada que guardar, y deshacerlos lo vuelve a deshabilitar', async () => {
    await show(<EditProfileScreen />);
    await press('Guardar');
    await write('Apellidos', 'Díaz');
    await write('Apellidos', ' ');
    await press('Guardar');
    expect(service.saveDetails).not.toHaveBeenCalled();
    expect(mockRouter.back).not.toHaveBeenCalled();
  });

  it('mientras guarda, el botón lo dice y no se puede repetir', async () => {
    let finish: () => void = () => undefined;
    service.saveDetails.mockReturnValueOnce(
      new Promise((resolve) => {
        finish = () => resolve({ ok: true, value: null });
      }),
    );
    await show(<EditProfileScreen />);
    await write('Apellidos', 'Díaz');
    await press('Guardar');
    expect(screen.queryByText('Guardar')).toBeNull();
    await press('Guardando');
    expect(service.saveDetails).toHaveBeenCalledTimes(1);
    await act(async () => finish());
    await waitFor(() => expect(mockRouter.back).toHaveBeenCalled());
  });

  it('guarda los datos sin tocar el nombre de usuario si no cambió', async () => {
    await show(<EditProfileScreen />);
    await write('Apellidos', 'Díaz');
    await press('Bajo');
    await press('Guardar');
    expect(service.changeUsername).not.toHaveBeenCalled();
    expect(service.saveDetails).toHaveBeenCalledWith({
      firstName: 'Ana',
      lastName: 'Díaz',
      instruments: ['Voz', 'Bajo'],
    });
    await waitFor(() => expect(mockRouter.back).toHaveBeenCalled());
    expect(profile()).toMatchObject({ lastName: 'Díaz' });
  });

  it('con un nombre de usuario ocupado no guarda nada', async () => {
    service.changeUsername.mockResolvedValueOnce({ ok: false, problem: 'username-taken' });
    await show(<EditProfileScreen />);
    await write('Nombre de usuario', 'Beto');
    await press('Guardar');
    expect(service.changeUsername).toHaveBeenCalledWith('beto');
    expect(await screen.findByText(/ya está en uso/)).toBeOnTheScreen();
    expect(service.saveDetails).not.toHaveBeenCalled();
    expect(profile()).toEqual(ANA);
  });
});

describe('Cerrar sesión', () => {
  beforeEach(() => useAccountStore.setState({ profile: ANA }));

  it('pide confirmación, se cierra aunque falle el servidor y vuelve a Perfil', async () => {
    service.signOut.mockRejectedValueOnce(new Error('sin red'));
    await show(<EditProfileScreen />);
    await press('Cerrar sesión');
    expect(profile()).toEqual(ANA);
    await press('Cerrar');
    await waitFor(() => expect(mockRouter.dismissTo).toHaveBeenCalledWith('/profile'));
    expect(profile()).toBeNull();
  });

  it('mientras sube el progreso no deja guardar; si no sube, avisa y lo conserva', async () => {
    const CAROL: Profile = { ...ANA, userId: 'carol-id', username: 'carol' };
    await act(async () => useAccountStore.setState({ profile: CAROL }));
    recordActivity(
      { type: 'theory', module: 'notes' },
      { total: 0, correct: 0, close: 0, corrected: 0, durationMs: 1000 },
    );
    let answer: (result: Awaited<ReturnType<typeof sync.upload>>) => void = () => undefined;
    sync.upload.mockReturnValue(new Promise((resolve) => (answer = resolve)));
    await show(<EditProfileScreen />);
    await write('Apellidos', 'Díaz');
    await press('Cerrar sesión');
    await press('Cerrar');
    expect(screen.getByText('Guardando tu progreso')).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'Guardar' })).toBeDisabled();

    await act(async () => answer({ ok: false, problem: 'offline' }));
    expect(await screen.findByText('Hay progreso sin subir')).toBeOnTheScreen();
    expect(profile()).toEqual(CAROL);
    await press('Cerrar igual');
    await waitFor(() => expect(profile()).toBeNull());
    expect(hasPendingPractice()).toBe(false);
    await act(async () => useAccountStore.setState({ profile: CAROL }));
    expect(hasPendingPractice()).toBe(true);
  });
});

describe('el progreso hecho sin cuenta', () => {
  const BETO: Profile = { ...ANA, userId: 'beto-id', username: 'beto' };
  const enterAs = (who: Profile | null) =>
    act(async () => useAccountStore.setState({ profile: who, progressOfferAnswered: false }));
  // El servidor responde con el perfil de quien tiene la sesión.
  beforeEach(() =>
    service.loadProfile.mockImplementation(async () => ({ ok: true, value: profile() ?? ANA })),
  );
  const xp = () => totalXp(useExperienceStore.getState().database);
  const theory = () => useLessonProgressStore.getState().modules.notes?.theoryCompleted;
  const practise = () => {
    recordActivity(
      { type: 'theory', module: 'notes' },
      { total: 0, correct: 0, close: 0, corrected: 0, durationMs: 1000 },
    );
    useLessonProgressStore.getState().completeTheory('notes');
    recordScaleNote('major', { letter: 'C', accidental: 0 });
  };

  it('no se añade solo; con "Ahora no" se queda aparte y se vuelve a preguntar', async () => {
    practise();
    const earned = xp();
    await enterAs(ANA);
    expect([xp(), theory(), storedUsage('scale')]).toEqual([0, undefined, []]);

    const view = await show(<ProfileScreen />);
    expect(screen.getByText('¿Añadir tu progreso?')).toBeOnTheScreen();
    await press('Ahora no');
    expect(screen.queryByText('¿Añadir tu progreso?')).toBeNull();
    expect(xp()).toBe(0);
    await view.unmount();

    await enterAs(null);
    expect([xp(), theory()]).toEqual([earned, true]);
    await enterAs(ANA);
    await show(<ProfileScreen />);
    expect(screen.getByText('¿Añadir tu progreso?')).toBeOnTheScreen();
  });

  it('con "Añadir" pasa entero a esa cuenta y a ninguna otra', async () => {
    await enterAs(null);
    const earned = xp();
    expect(earned).toBeGreaterThan(0);
    await enterAs(ANA);
    const view = await show(<ProfileScreen />);
    await press('Añadir');
    expect([xp(), theory(), storedUsage('scale').length]).toEqual([earned, true, 1]);
    await view.unmount();

    await enterAs(null);
    expect([xp(), theory(), storedUsage('scale')]).toEqual([0, undefined, []]);
    await enterAs(BETO);
    await show(<ProfileScreen />);
    expect(screen.queryByText('¿Añadir tu progreso?')).toBeNull();
    expect(xp()).toBe(0);
    await enterAs(ANA);
    expect([xp(), theory()]).toEqual([earned, true]);
  });
});
