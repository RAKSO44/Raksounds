import { ReactNode } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { act, render, screen, userEvent } from '@testing-library/react-native';

import { generatePractice, generateReview, LessonExercise, noteMidi } from '@/domain/lessons';
import { figureById, FigureId } from '@/domain/rhythm';
import { EMPTY_DATABASE, totalXp } from '@/domain/experience';
import { useExperienceStore } from '@/shared/experience';
import { ThemeProvider } from '@/shared/theme';
import { storedUsage } from '@/shared/usage';

import { useLessonProgressStore } from '@/shared/lesson-progress';
import { PracticeScreen } from '../PracticeScreen';

function Providers({ children }: { children: ReactNode }) {
  return (
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 360, height: 720 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <ThemeProvider>{children}</ThemeProvider>
    </SafeAreaProvider>
  );
}

const mockBack = jest.fn();
const mockReplace = jest.fn();
let mockModule = 'notes';
let mockExtra: Record<string, string> = {};
jest.mock('expo-router', () => ({
  useNavigation: () => ({ isFocused: () => true }),
  useRouter: () => ({ push: jest.fn(), back: mockBack, replace: mockReplace }),
  useLocalSearchParams: () => ({ module: mockModule, ...mockExtra }),
}));

const mockNoteOn = jest.fn((_midi: number) => 1);
jest.mock('@/infrastructure/audio/PianoSamplerPlayer', () => ({
  createPianoSamplerPlayer: () => ({
    load: jest.fn().mockResolvedValue(undefined),
    noteOn: (midi: number) => mockNoteOn(midi),
    playTimed: jest.fn(() => 1),
    noteOff: jest.fn(),
    stopAll: jest.fn(),
    unload: jest.fn().mockResolvedValue(undefined),
  }),
}));

const { soundEffects: mockSoundEffects } = jest.requireMock<{
  soundEffects: { play: jest.Mock };
}>('@/infrastructure/audio/soundEffects');

/** La semilla del intento sale de `Date.now()`: fijarla hace el intento conocido. */
const SEED = 1234;
const first = generatePractice('notes', SEED)[0];
if (first.mechanic !== 'choice') throw new Error('el ejercicio 1 es de elegir');
const RIGHT = first.answer;
const WRONG = first.options.find((option) => option.id !== RIGHT)!.label;

beforeEach(() => {
  useExperienceStore.setState({ database: EMPTY_DATABASE });
  mockModule = 'notes';
  mockExtra = {};
  jest.spyOn(Date, 'now').mockReturnValue(SEED);
  mockSoundEffects.play.mockClear();
  mockBack.mockClear();
  mockReplace.mockClear();
  mockNoteOn.mockClear();
});

const renderScreen = () => render(<PracticeScreen />, { wrapper: Providers });

describe('PracticeScreen', () => {
  it('"Comprobar" se habilita al elegir y corrige con su efecto', async () => {
    const user = userEvent.setup();
    await renderScreen();

    expect(screen.getByText(first.prompt)).toBeTruthy();
    const check = screen.getByRole('button', { name: 'Comprobar' });
    expect(check).toBeDisabled();

    await user.press(screen.getByLabelText(RIGHT));
    await user.press(screen.getByRole('button', { name: 'Comprobar' }));

    expect(screen.getByText('¡Bien hecho!')).toBeTruthy();
    expect(mockSoundEffects.play).toHaveBeenCalledWith('success');
    expect(screen.getByRole('button', { name: 'Continuar' })).toBeEnabled();
  });

  it('al fallar muestra la explicación del concepto', async () => {
    const user = userEvent.setup();
    await renderScreen();

    await user.press(screen.getByLabelText(WRONG));
    await user.press(screen.getByRole('button', { name: 'Comprobar' }));

    expect(screen.getByText('No es correcto')).toBeTruthy();
    expect(screen.getByText(first.explanation)).toBeTruthy();
    expect(mockSoundEffects.play).toHaveBeenCalledWith('error');
  });

  it('la nota marcada: cada alternativa y cada barra suenan al tocarlas', async () => {
    const user = userEvent.setup();
    await renderScreen();
    await act(async () => {}); // carga de las muestras

    await user.press(screen.getByLabelText(RIGHT));
    expect(mockNoteOn).toHaveBeenCalledWith(first.options.find((o) => o.id === RIGHT)!.midi);

    mockNoteOn.mockClear();
    await user.press(screen.getByLabelText('Nota DO'));
    expect(mockNoteOn).toHaveBeenCalledWith(noteMidi(0));
  });

  it('al comprobar, la escala muestra el nombre de todas las notas', async () => {
    const user = userEvent.setup();
    await renderScreen();
    expect(screen.queryByLabelText('Nota SI')).toBeNull();

    await user.press(screen.getByLabelText(RIGHT));
    await user.press(screen.getByRole('button', { name: 'Comprobar' }));

    for (const name of ['DO', 'RE', 'MI', 'FA', 'SOL', 'LA', 'SI']) {
      expect(screen.getByLabelText(`Nota ${name}`)).toBeTruthy();
    }
  });

  it('el Módulo 3 avisa antes del primer ejercicio que una negra vale un pulso', async () => {
    mockModule = 'figures';
    const user = userEvent.setup();
    await renderScreen();
    const firstFigures = generatePractice('figures', SEED)[0];

    expect(screen.getByText('pulso.')).toBeTruthy();
    expect(screen.getByLabelText('Negra')).toBeTruthy();
    expect(screen.queryByText(firstFigures.prompt)).toBeNull();

    await user.press(screen.getByRole('button', { name: 'Continuar' }));
    expect(screen.getByText(firstFigures.prompt)).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Comprobar' })).toBeDisabled();
  });

  it('el Módulo 1 empieza directo en el primer ejercicio', async () => {
    await renderScreen();
    expect(screen.queryByText('pulso.')).toBeNull();
    expect(screen.getByText(first.prompt)).toBeTruthy();
  });

  it('salir pide confirmación', async () => {
    const user = userEvent.setup();
    await renderScreen();
    await user.press(screen.getByLabelText('Volver'));
    expect(screen.getByText('¿Salir de la práctica?')).toBeTruthy();
    await user.press(screen.getByText('Salir'));
    expect(mockBack).toHaveBeenCalled();
  });

  const press = (user: ReturnType<typeof userEvent.setup>, name: string) =>
    user.press(screen.getByRole('button', { name }));
  const solve = async (user: ReturnType<typeof userEvent.setup>, exercise: LessonExercise) => {
    for (const label of rightLabels(exercise)) await user.press(screen.getByLabelText(label));
    await press(user, 'Comprobar');
    expect(screen.getByText('¡Bien hecho!')).toBeTruthy();
  };
  const bar = () => screen.getByRole('progressbar').props.accessibilityValue;

  it('al fallar se puede reintentar ahí mismo o saltar, y la barra avanza al acertar', async () => {
    const user = userEvent.setup();
    await renderScreen();
    expect(bar()).toMatchObject({ now: 0, max: 15 });

    await user.press(screen.getByLabelText(WRONG));
    await press(user, 'Comprobar');
    expect(bar()).toMatchObject({ now: 0 });
    await press(user, 'Reintentar');
    // El mismo ejercicio, vacío, y con salida si no se quiere corregir.
    expect(screen.getByText(first.prompt)).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Comprobar' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Saltar' })).toBeTruthy();

    await user.press(screen.getByLabelText(WRONG));
    await press(user, 'Comprobar');
    await press(user, 'Reintentar');
    await solve(user, first);
    expect(bar()).toMatchObject({ now: 1 });
    expect(screen.queryByRole('button', { name: 'Reintentar' })).toBeNull();
    await press(user, 'Continuar');
    expect(bar()).toMatchObject({ now: 1 });
  });

  it('una lección termina con sus fallos corregidos o no, y dice qué queda por repasar', async () => {
    mockModule = 'figures';
    useLessonProgressStore.setState({ modules: {} });
    const user = userEvent.setup();
    await renderScreen();
    const lesson = generatePractice('figures', SEED, 'lesson1');
    const [failed] = lesson;
    if (failed.mechanic !== 'choice') throw new Error();

    await press(user, 'Continuar'); // la introducción
    const wrong = failed.options.find((option) => option.id !== failed.answer)!;
    await user.press(screen.getByLabelText(wrong.label));
    await press(user, 'Comprobar');
    await press(user, 'Continuar');
    for (const exercise of lesson.slice(1)) {
      await solve(user, exercise);
      await press(user, 'Continuar');
    }

    expect(mockReplace).toHaveBeenCalledTimes(1);
    expect(mockReplace).toHaveBeenCalledWith({
      pathname: '/lesson/result',
      params: {
        module: 'figures',
        set: 'lesson1',
        score: '11',
        failed: '1',
        pending: '1',
        from: String(SEED),
        activity: expect.any(String),
      },
    });
    // 11 de 12 pasa del 80 %: completada, con 15 de la lección y 3 de precisión.
    expect(useLessonProgressStore.getState().modules.figures?.completedSets).toEqual(['lesson1']);
    expect(totalXp(useExperienceStore.getState().database)).toBe(18);
  }, 30_000);

  it('el repaso recupera lo pendiente y conserva los aciertos a la primera', async () => {
    mockModule = 'figures';
    // De los fallos 1 y 2, el 2 ya se había corregido en el momento.
    mockExtra = { set: 'lesson1', review: '1,2', pending: '1', score: '10', from: '77' };
    const user = userEvent.setup();
    await renderScreen();
    expect(screen.getByText(/Repaso$/)).toBeTruthy();
    const review = generateReview({
      id: 'figures',
      set: 'lesson1',
      from: 77,
      positions: [1, 2],
      seed: SEED,
    });
    for (const exercise of review) {
      await solve(user, exercise);
      await press(user, 'Continuar');
    }
    expect(mockReplace.mock.calls[0][0].params).toMatchObject({
      score: '10',
      failed: '',
      pending: '',
      gained: '1',
      from: '77',
    });
  });
});

/** Lo que hay que tocar, en orden, para responder bien un ejercicio de figuras. */
function rightLabels(exercise: LessonExercise): string[] {
  const nameOf = (id: string) => figureById(id as FigureId).name;
  switch (exercise.mechanic) {
    case 'choice':
      return [exercise.options.find((option) => option.id === exercise.answer)!.label];
    case 'sequence':
      return exercise.answer.map(nameOf);
    case 'fill-bar':
      return exercise.example
        .slice(exercise.given.length)
        .map((id) => `${nameOf(id)}. Toca para ponerla en la barra`);
    default:
      throw new Error(exercise.mechanic);
  }
}

it('guarda cada respuesta y, al salir a mitad, la lección como abandonada', async () => {
  const user = userEvent.setup();
  const known = new Set(storedUsage('activity').map(({ id }) => id));
  const { unmount } = await renderScreen();
  await act(async () => {}); // carga de las muestras

  // La primera escucha de una opción es normal; la segunda, una repetición.
  await user.press(screen.getByLabelText(WRONG));
  await user.press(screen.getByLabelText(WRONG));
  await user.press(screen.getByRole('button', { name: 'Comprobar' }));
  await user.press(screen.getByRole('button', { name: 'Reintentar' }));
  await user.press(screen.getByLabelText(RIGHT));
  await user.press(screen.getByRole('button', { name: 'Comprobar' }));
  await unmount();

  const base = { skill: 'NotaNombrar', position: 1 };
  expect(storedUsage('activity').filter(({ id }) => !known.has(id))).toEqual([
    expect.objectContaining({
      activity: 'NotasMusicalesPractica',
      status: 'Abandonada',
      total: 15,
      seed: SEED,
      isReview: false,
      answers: [
        expect.objectContaining({
          ...base,
          attempt: 1,
          result: 'Incorrecto',
          replays: 1,
          detail: { kind: 'lesson', expected: RIGHT, given: WRONG },
        }),
        expect.objectContaining({
          ...base,
          attempt: 2,
          result: 'Correcto',
          replays: 0,
          detail: { kind: 'lesson', expected: RIGHT, given: RIGHT },
        }),
      ],
    }),
  ]);
  // Abandonar no da experiencia ni entra en su historial.
  expect(useExperienceStore.getState().database.T_ActividadRealizada).toEqual([]);
});
