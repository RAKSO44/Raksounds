import { ReactNode } from 'react';
import { act, fireEvent, render, screen, userEvent, waitFor } from '@testing-library/react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import type { IProgressSyncService } from '@/domain/sync';
import { useAccountStore } from '@/shared/account';
import { recordActivity } from '@/shared/experience';
import { hasPendingPractice } from '@/shared/sync';
import { useSettingsStore } from '@/shared/settings';
import { ThemeProvider } from '@/shared/theme';

import { SettingsScreen } from '../SettingsScreen';

jest.mock('expo-router', () => ({
  useRouter: () => ({ push: jest.fn(), back: jest.fn() }),
  useNavigation: () => ({ isFocused: () => true }),
}));

jest.mock('@/infrastructure/supabase/accountService', () => ({
  accountService: { signOut: jest.fn().mockRejectedValue(new Error('sin red')) },
}));

jest.mock('@/infrastructure/supabase/progressSyncService', () => ({
  progressSyncService: { upload: jest.fn(), download: jest.fn(), scores: jest.fn() },
}));
const { progressSyncService: sync } = jest.requireMock<{
  progressSyncService: jest.Mocked<IProgressSyncService>;
}>('@/infrastructure/supabase/progressSyncService');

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

const renderScreen = () => render(<SettingsScreen />, { wrapper: Providers });

beforeEach(() => {
  // El store es global: se restaura a los valores por defecto entre tests.
  useSettingsStore.setState({
    hapticsEnabled: true,
    themeMode: 'system',
    showOctave: false,
    soundEffectsEnabled: true,
  });
});

describe('SettingsScreen', () => {
  it('muestra las secciones de ajustes', async () => {
    await renderScreen();

    expect(screen.getByText('Configuración')).toBeOnTheScreen();
    expect(screen.getByText('Háptica')).toBeOnTheScreen();
    expect(screen.getByText('Octava')).toBeOnTheScreen();
    expect(screen.getByText('Efectos de sonido')).toBeOnTheScreen();
    expect(screen.getByText('Créditos')).toBeOnTheScreen();
    for (const option of ['Claro', 'Oscuro', 'Sistema']) {
      expect(screen.getByText(option)).toBeOnTheScreen();
    }
  });

  it('apagar el toggle desactiva la háptica en el store', async () => {
    await renderScreen();

    fireEvent(screen.getByRole('switch', { name: 'Háptica' }), 'valueChange', false);

    expect(useSettingsStore.getState().hapticsEnabled).toBe(false);
  });

  it('apagar los efectos de sonido lo guarda en el store', async () => {
    await renderScreen();

    const toggle = screen.getByRole('switch', { name: 'Efectos de sonido' });
    expect(toggle.props.value).toBe(true);

    fireEvent(toggle, 'valueChange', false);

    expect(useSettingsStore.getState().soundEffectsEnabled).toBe(false);
  });

  it('la octava arranca desactivada y encenderla la guarda en el store', async () => {
    await renderScreen();

    const toggle = screen.getByRole('switch', { name: 'Octava' });
    expect(toggle.props.value).toBe(false);

    fireEvent(toggle, 'valueChange', true);

    expect(useSettingsStore.getState().showOctave).toBe(true);
  });

  it('elegir un modo de apariencia lo guarda en el store', async () => {
    const user = userEvent.setup();
    await renderScreen();

    await user.press(screen.getByText('Oscuro'));

    expect(useSettingsStore.getState().themeMode).toBe('dark');
  });

  it('la cuenta solo aparece con sesión, y se cierra aunque falle el servidor', async () => {
    const user = userEvent.setup();
    useAccountStore.setState({ profile: null });
    const { rerender } = await renderScreen();
    expect(screen.queryByText('Cerrar sesión')).toBeNull();

    await act(async () => {
      useAccountStore.setState({
        profile: {
          userId: 'ana-id',
          email: 'ana@x.com',
          username: 'ana',
          firstName: '',
          lastName: '',
          instruments: [],
        },
      });
    });
    await rerender(<SettingsScreen />);
    await user.press(screen.getByText('Cerrar sesión'));
    await user.press(screen.getByText('Cerrar'));
    await waitFor(() => expect(useAccountStore.getState().profile).toBeNull());
  });

  it('con progreso sin subir avisa, y si se cierra igual lo conserva para esa cuenta', async () => {
    const user = userEvent.setup();
    const profile = {
      userId: 'beto-id',
      email: 'beto@x.com',
      username: 'beto',
      firstName: '',
      lastName: '',
      instruments: [],
    };
    useAccountStore.setState({ profile });
    recordActivity(
      { type: 'theory', module: 'notes' },
      { total: 0, correct: 0, close: 0, corrected: 0, durationMs: 1000 },
    );
    sync.upload.mockResolvedValue({ ok: false, problem: 'offline' });
    await renderScreen();
    await user.press(screen.getByText('Cerrar sesión'));
    await user.press(screen.getByText('Cerrar'));
    expect(await screen.findByText('Hay progreso sin subir')).toBeOnTheScreen();
    expect(useAccountStore.getState().profile).toEqual(profile);

    await user.press(screen.getByText('Cerrar igual'));
    await waitFor(() => expect(useAccountStore.getState().profile).toBeNull());
    expect(hasPendingPractice()).toBe(false);
    await act(async () => useAccountStore.setState({ profile }));
    expect(hasPendingPractice()).toBe(true);
    await act(async () => useAccountStore.setState({ profile: null }));
  });
});
