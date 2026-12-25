import { ReactNode } from 'react';
import { render, screen, userEvent } from '@testing-library/react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { MicrophonePermission } from '@/domain/audio';
import { EMPTY_PROGRESS, exerciseModules, PRACTICE_KINDS } from '@/domain/lessons';
import {
  useLessonProgressStore,
  usePracticeGuideStore,
  useStageSelectionStore,
} from '@/shared/lesson-progress';
import { ThemeProvider } from '@/shared/theme';

import { ExercisesScreen } from '../ExercisesScreen';

const mockPush = jest.fn();
const mockNavigate = jest.fn();
jest.mock('expo-router', () => ({
  useRouter: () => ({
    push: mockPush,
    navigate: mockNavigate,
    back: jest.fn(),
    dismissAll: jest.fn(),
  }),
  useFocusEffect: jest.fn(),
}));

let mockPermission: MicrophonePermission = 'granted';
const mockRequestPermission = jest.fn(() => Promise.resolve(mockPermission));
jest.mock('@/infrastructure/audio/microphone', () => ({
  microphone: {
    requestPermission: () => mockRequestPermission(),
    start: jest.fn(),
    stop: jest.fn(),
  },
}));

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

beforeEach(() => {
  mockPush.mockClear();
  mockRequestPermission.mockClear();
  mockPermission = 'granted';
  mockNavigate.mockClear();
  useLessonProgressStore.setState({ modules: {} });
  // Con el consejo ya visto: sus casos van aparte.
  usePracticeGuideStore.setState({ advised: [...PRACTICE_KINDS], announced: [] });
});

describe('ExercisesScreen', () => {
  it('ofrece los dos tipos auditivos, sin modo mixto', async () => {
    await render(<ExercisesScreen />, { wrapper: Providers });

    expect(screen.getByText('Identificación de intervalo')).toBeOnTheScreen();
    expect(screen.getByText('Identificación de nota')).toBeOnTheScreen();
    expect(screen.queryByLabelText('Mixto')).toBeNull();
  });

  it('elegir un modo lleva a la selección de nivel con ese modo', async () => {
    const user = userEvent.setup();
    await render(<ExercisesScreen />, { wrapper: Providers });

    await user.press(screen.getByText('Identificación de nota'));

    expect(mockPush).toHaveBeenCalledWith({
      pathname: '/exercise/levels',
      params: { mode: 'note' },
    });
  });

  it('ofrece los dos ejercicios de entonación, que llevan a su selección de nivel', async () => {
    const user = userEvent.setup();
    await render(<ExercisesScreen />, { wrapper: Providers });

    expect(screen.getByText('Ejercicios de entonación')).toBeOnTheScreen();
    await user.press(screen.getByText('Entonación de notas'));

    expect(mockRequestPermission).toHaveBeenCalledTimes(1);
    expect(mockPush).toHaveBeenCalledWith({
      pathname: '/exercise/levels',
      params: { mode: 'singNote' },
    });
  });

  it('los auditivos no piden el micrófono', async () => {
    const user = userEvent.setup();
    await render(<ExercisesScreen />, { wrapper: Providers });

    await user.press(screen.getByText('Identificación de intervalo'));

    expect(mockRequestPermission).not.toHaveBeenCalled();
  });

  it('sin permiso de micrófono avisa y no deja entrar; al volver a pulsar lo pide de nuevo', async () => {
    mockPermission = 'denied';
    const user = userEvent.setup();
    await render(<ExercisesScreen />, { wrapper: Providers });

    await user.press(screen.getByText('Entonación de intervalos'));

    expect(await screen.findByText('Activa el micrófono')).toBeOnTheScreen();
    expect(mockPush).not.toHaveBeenCalled();

    await user.press(screen.getByText('Ahora no'));
    mockPermission = 'granted';
    await user.press(screen.getByText('Entonación de intervalos'));

    expect(mockRequestPermission).toHaveBeenCalledTimes(2);
    expect(mockPush).toHaveBeenCalledWith({
      pathname: '/exercise/levels',
      params: { mode: 'singInterval' },
    });
  });
});

describe('consejo de ver antes la ruta', () => {
  const LEARNED = { ...EMPTY_PROGRESS, theoryCompleted: true, practiceCompleted: true };
  beforeEach(() => usePracticeGuideStore.setState({ advised: [] }));

  it('la primera vez recomienda los módulos del ejercicio y deja practicar igual', async () => {
    const user = userEvent.setup();
    await render(<ExercisesScreen />, { wrapper: Providers });

    await user.press(screen.getByText('Identificación de intervalo'));
    expect(screen.getByLabelText(/^Ver el módulo 1: /)).toBeOnTheScreen();
    expect(screen.getAllByLabelText(/^Ver el módulo (7|8|9|10|11): /)).toHaveLength(5);
    expect(mockPush).not.toHaveBeenCalled();

    await user.press(screen.getByText('Practicar igual'));
    expect(mockPush).toHaveBeenCalledTimes(1);
    // Ya avisado: la próxima vez entra directo.
    expect(usePracticeGuideStore.getState().advised).toEqual(['interval']);
  });

  it('tocar un módulo lleva a verlo en la ruta, y entonces el consejo vuelve a salir', async () => {
    const user = userEvent.setup();
    await render(<ExercisesScreen />, { wrapper: Providers });

    await user.press(screen.getByText('Entonación de notas'));
    await user.press(screen.getByLabelText(/^Ver el módulo 1: Las notas musicales/));
    expect(useStageSelectionStore.getState().pendingModule).toBe('notes');
    expect(mockNavigate).toHaveBeenCalledWith('/');
    expect(mockRequestPermission).not.toHaveBeenCalled();
    expect(usePracticeGuideStore.getState().advised).toEqual([]);
  });

  it('en entonación de notas recomienda lo de todos los niveles, no solo lo del 1', async () => {
    const user = userEvent.setup();
    await render(<ExercisesScreen />, { wrapper: Providers });

    await user.press(screen.getByText('Entonación de notas'));
    const shown = screen
      .getAllByLabelText(/^Ver el módulo/)
      .map((row) => Number(/\d+/.exec(String(row.props.accessibilityLabel))?.[0]));
    // La misma lista que abre la brújula en la pantalla de niveles.
    expect(shown).toEqual(exerciseModules('singNote').map(({ module }) => module.number));
  });

  it('marca lo ya completado, y dice si algo aún no está listo', async () => {
    useLessonProgressStore.setState({ modules: { notes: LEARNED } });
    const user = userEvent.setup();
    await render(<ExercisesScreen />, { wrapper: Providers });

    await user.press(screen.getByText('Identificación de nota'));
    expect(
      screen.getByLabelText('Ver el módulo 1: Las notas musicales. Todos los niveles. Completado'),
    ).toBeOnTheScreen();
    expect(
      screen.getByLabelText('Ver el módulo 11: Intervalos 1. Todos los niveles. Próximamente'),
    ).toBeOnTheScreen();
  });

  it('sin micrófono, el aviso del permiso toma el lugar del consejo', async () => {
    mockPermission = 'denied';
    const user = userEvent.setup();
    await render(<ExercisesScreen />, { wrapper: Providers });

    await user.press(screen.getByText('Entonación de notas'));
    await user.press(screen.getByText('Practicar igual'));
    expect(await screen.findByText('Activa el micrófono')).toBeOnTheScreen();
    expect(screen.queryByText('Antes de empezar')).toBeNull();
    await user.press(screen.getByText('Ahora no'));
    expect(screen.queryByText('Antes de empezar')).toBeNull();
  });

  it('con lo necesario visto, entra directo', async () => {
    useLessonProgressStore.setState({ modules: { notes: LEARNED } });
    const user = userEvent.setup();
    await render(<ExercisesScreen />, { wrapper: Providers });

    await user.press(screen.getByText('Entonación de notas'));
    expect(mockPush).toHaveBeenCalledTimes(1);
  });
});
