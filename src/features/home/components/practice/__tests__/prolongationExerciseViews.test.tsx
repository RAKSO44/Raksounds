import { ReactNode } from 'react';
import { fireEvent, render, screen, userEvent } from '@testing-library/react-native';

import {
  generatePractice,
  LessonExercise,
  meterClip,
  PracticeSetId,
  tiedFigures,
} from '@/domain/lessons';
import { ThemeProvider } from '@/shared/theme';

import { ClipPlayer } from '../../../hooks/useClipPlayer';
import { LessonExerciseView } from '../LessonExerciseView';

jest.mock('@/infrastructure/audio/PianoSamplerPlayer', () => ({
  createPianoSamplerPlayer: () => ({
    load: jest.fn().mockResolvedValue(undefined),
    noteOn: jest.fn(() => 1),
    noteOff: jest.fn(),
    playTimed: jest.fn(() => 1),
    stopAll: jest.fn(),
    unload: jest.fn().mockResolvedValue(undefined),
  }),
}));

function Providers({ children }: { children: ReactNode }) {
  return <ThemeProvider>{children}</ThemeProvider>;
}

const player: ClipPlayer & { play: jest.Mock } = {
  ready: true,
  play: jest.fn(() => 0),
  playNote: jest.fn(),
  stop: jest.fn(),
};
beforeEach(() => player.play.mockClear());

function at<M extends LessonExercise['mechanic']>(
  set: PracticeSetId,
  position: number,
  mechanic: M,
) {
  const exercise = generatePractice('prolongations', 2024, set)[position - 1];
  if (exercise.mechanic !== mechanic) throw new Error(`${position} es ${exercise.mechanic}`);
  // Seguro: se acaba de comprobar su mecánica.
  return exercise as Extract<LessonExercise, { mechanic: M }>;
}

async function show(exercise: LessonExercise, revealed = false) {
  const onAnswer = jest.fn();
  await render(
    <LessonExerciseView
      exercise={exercise}
      revealed={revealed}
      player={player}
      onAnswer={onAnswer}
    />,
    { wrapper: Providers },
  );
  // Las líneas se dibujan al conocer su ancho, que en Jest nadie mide.
  const unmeasured = screen.container.queryAll((node) => typeof node.props.onLayout === 'function');
  for (const node of unmeasured) {
    await fireEvent(node, 'layout', { nativeEvent: { layout: { width: 328, height: 100 } } });
  }
  return onAnswer;
}

describe('ejercicios del Módulo 6', () => {
  it('ligar: tocar una nota la liga con la siguiente y tocarla de nuevo la suelta', async () => {
    const user = userEvent.setup();
    const onAnswer = await show(at('lesson2', 3, 'tie'));
    // La última de las cuatro no tiene con qué ligarse.
    const notes = screen.getAllByLabelText('Negra. Toca para ligarla o soltarla');
    expect(notes).toHaveLength(3);
    await user.press(notes[1]);
    expect(onAnswer).toHaveBeenLastCalledWith({ kind: 'tied', at: [1] });
    await user.press(
      screen.getByLabelText('Negra ligada a la siguiente. Toca para ligarla o soltarla'),
    );
    expect(onAnswer).toHaveBeenLastCalledWith(null);
  });

  it('ligar: el parlante hace sonar el ritmo ligado', async () => {
    const user = userEvent.setup();
    const exercise = at('lesson2', 3, 'tie');
    await show(exercise);
    await user.press(screen.getByLabelText('El ritmo: escuchar'));
    expect(player.play).toHaveBeenLastCalledWith(
      meterClip(exercise.meter, tiedFigures(exercise.figures, exercise.answer), { countIn: true }),
    );
  });

  it('escribir con puntillo: solo sale su herramienta, y lo puesto se entrega con él', async () => {
    const user = userEvent.setup();
    const onAnswer = await show({
      ...at('lesson1', 12, 'fill-bar'),
      capacity: 16,
      meter: { beats: 4, beatFigure: 'quarter' },
    });
    expect(screen.queryByLabelText(/^Ligadura:/)).toBeNull();
    await user.press(screen.getByLabelText('Blanca. Toca para ponerla en la barra'));
    await user.press(screen.getByLabelText(/^Puntillo:/));
    await user.press(screen.getByLabelText(/^Blanca(?!.*ponerla)/));
    await user.press(screen.getByLabelText('Negra. Toca para ponerla en la barra'));
    expect(onAnswer).toHaveBeenLastCalledWith({ kind: 'bar', figures: ['half.', 'quarter'] });
  });

  it('tocar: con corcheas, un punto marca la mitad de cada pulso', async () => {
    await show(at('lesson1', 5, 'tap'));
    expect(
      screen.getByLabelText('El ritmo, en cuatro cuartos: blanca con puntillo, negra'),
    ).toBeTruthy();
    expect(screen.getByText(/toca 4 veces, una donde empieza cada sonido/)).toBeTruthy();
    expect(screen.queryByText('·')).toBeNull();
    await screen.unmount();
    const { pattern } = at('lesson1', 9, 'tap');
    await show(at('lesson1', 9, 'tap'));
    expect(screen.getAllByText('·')).toHaveLength(pattern!.meter.beats);
  });

  it('¿cuál suena?: los compases no se oyen hasta corregir', async () => {
    const user = userEvent.setup();
    const exercise = at('lesson1', 11, 'choice');
    if (exercise.stimulus?.kind !== 'clips') throw new Error();
    await show(exercise);
    await user.press(screen.getByLabelText('El compás: escuchar'));
    expect(player.play).toHaveBeenLastCalledWith(exercise.stimulus.clips[0].clip);
    await user.press(screen.getByLabelText(exercise.options[0].label));
    expect(player.play).toHaveBeenCalledTimes(1);
    await screen.unmount();
    await show(exercise, true);
    await user.press(screen.getByLabelText(exercise.options[0].label));
    expect(player.play).toHaveBeenCalledTimes(2);
  });

  it('¿en qué momento?: no se puede escuchar hasta corregir', async () => {
    const exercise = at('lesson1', 7, 'choice');
    await show(exercise);
    expect(screen.queryByLabelText('El compás: escuchar')).toBeNull();
    await screen.unmount();
    await show(exercise, true);
    expect(screen.getByLabelText('El compás: escuchar')).toBeTruthy();
  });

  it.each(['lesson1', 'lesson2', 'mixed'] as const)(
    '%s: todos sus ejercicios se pintan, antes y después de corregir',
    async (set) => {
      for (const exercise of generatePractice('prolongations', 77, set)) {
        for (const revealed of [false, true]) {
          await show(exercise, revealed);
          expect(screen.toJSON()).not.toBeNull();
          await screen.unmount();
        }
      }
    },
  );
});
