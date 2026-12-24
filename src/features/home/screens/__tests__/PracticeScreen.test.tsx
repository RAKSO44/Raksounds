import { ReactNode } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { act, render, screen, userEvent } from '@testing-library/react-native';

import { generatePractice, generateVariant, LessonExercise, noteMidi } from '@/domain/lessons';
import { figureById, FigureId } from '@/domain/rhythm';
import { EMPTY_DATABASE, totalXp } from '@/domain/experience';
import { useExperienceStore } from '@/shared/experience';
import { ThemeProvider } from '@/shared/theme';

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
jest.mock('expo-router', () => ({
  useRouter: () => ({ push: jest.fn(), back: mockBack, replace: mockReplace }),
  useLocalSearchParams: () => ({ module: mockModule }),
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

  it('una lección: el fallo vuelve al final tras un aviso, y al terminar queda completada', async () => {
    mockModule = 'figures';
    useLessonProgressStore.setState({ modules: {} });
    const user = userEvent.setup();
    await renderScreen();
    const lesson = generatePractice('figures', SEED, 'lesson1');
    const [failed] = lesson;
    if (failed.mechanic !== 'choice') throw new Error();
    const press = (name: string) => user.press(screen.getByRole('button', { name }));
    const solve = async (exercise: LessonExercise) => {
      for (const label of rightLabels(exercise)) await user.press(screen.getByLabelText(label));
      await press('Comprobar');
      expect(screen.getByText('¡Bien hecho!')).toBeTruthy();
      await press('Continuar');
    };

    await press('Continuar'); // la introducción
    const wrong = failed.options.find((option) => option.id !== failed.answer)!;
    await user.press(screen.getByLabelText(wrong.label));
    await press('Comprobar');
    await press('Continuar');
    for (const exercise of lesson.slice(1)) await solve(exercise);

    expect(screen.getByText(/Repasemos/)).toBeTruthy();
    expect(mockReplace).not.toHaveBeenCalled();
    await press('Continuar');
    await solve(generateVariant('figures', 'lesson1', failed, SEED + 1000));

    expect(mockReplace).toHaveBeenCalledWith({
      pathname: '/lesson/result',
      params: { module: 'figures', set: 'lesson1', score: '11', activity: expect.any(String) },
    });
    expect(useLessonProgressStore.getState().modules.figures?.completedSets).toEqual(['lesson1']);
    // 15 por la lección nueva, 3 por sus aciertos y 1 por corregir el fallo.
    expect(totalXp(useExperienceStore.getState().database)).toBe(19);
  }, 30_000);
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
