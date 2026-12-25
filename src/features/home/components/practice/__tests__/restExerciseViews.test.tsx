import { ReactNode } from 'react';
import { fireEvent, render, screen, userEvent, waitFor } from '@testing-library/react-native';

import {
  generatePractice,
  LessonExercise,
  meterClip,
  PracticeSetId,
  silencedFigures,
} from '@/domain/lessons';
import { writtenName } from '@/domain/rhythm';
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
  const exercise = generatePractice('rests', 2024, set)[position - 1];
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

describe('ejercicios del Módulo 5', () => {
  it('silenciar: tocar una negra la calla y tocarla de nuevo la devuelve', async () => {
    const user = userEvent.setup();
    const onAnswer = await show(at('lesson1', 7, 'silence'));
    await user.press(screen.getAllByLabelText('Negra. Toca para cambiarla')[2]);
    expect(onAnswer).toHaveBeenLastCalledWith({ kind: 'silenced', at: [2] });
    expect(screen.getAllByLabelText('Negra. Toca para cambiarla')).toHaveLength(3);
    await user.press(screen.getByLabelText('Silencio de negra. Toca para cambiarla'));
    expect(onAnswer).toHaveBeenLastCalledWith(null);
  });

  it('silenciar: el parlante hace sonar el ritmo con sus silencios', async () => {
    const user = userEvent.setup();
    const exercise = at('lesson1', 7, 'silence');
    await show(exercise);
    await user.press(screen.getByLabelText('El ritmo: escuchar'));
    expect(player.play).toHaveBeenLastCalledWith(
      meterClip(exercise.meter, silencedFigures(exercise.figures, exercise.answer), {
        countIn: true,
      }),
    );
  });

  it('silenciar: al fallar se escribe lo que sonó y ya no se cambia nada', async () => {
    await show(at('lesson1', 7, 'silence'), true);
    expect(screen.getByText('Lo que sonó:')).toBeTruthy();
    expect(screen.queryByLabelText('Negra. Toca para cambiarla')).toBeNull();
  });

  it('tocar y callar: el ritmo se lee y se dice cuántos toques son', async () => {
    const { metronome } = jest.requireMock('@/infrastructure/audio/metronome') as {
      metronome: { loop: jest.Mock };
    };
    metronome.loop.mockClear();
    const exercise = at('lesson1', 8, 'tap');
    await show(exercise);
    await waitFor(() => expect(metronome.loop).toHaveBeenCalledTimes(1));
    expect(
      screen.getByLabelText(
        `El ritmo, en cuatro cuartos: ${exercise.pattern!.written.map(writtenName).join(', ')}`,
      ),
    ).toBeTruthy();
    expect(screen.getByLabelText('Compás de cuatro cuartos')).toBeTruthy();
    expect(screen.getByText(/toca 6 veces, una con cada negra/)).toBeTruthy();
  });

  it('llenar con silencios: van en su fila, suenan solo con el pulso y se entregan', async () => {
    const user = userEvent.setup();
    const exercise = at('lesson1', 10, 'fill-bar');
    const onAnswer = await show(exercise);
    await user.press(screen.getByLabelText('Blanca. Toca para ponerla en la barra'));
    await user.press(screen.getByLabelText('Silencio de blanca. Toca para ponerlo en la barra'));
    expect(player.play).toHaveBeenLastCalledWith(
      meterClip(exercise.meter!, ['rest:half']),
      expect.anything(),
    );
    expect(onAnswer).toHaveBeenLastCalledWith({ kind: 'bar', figures: ['half', 'rest:half'] });
  });

  it('el silencio que falta: el compás y su cuenta se ven desde el principio', async () => {
    await show(at('lesson1', 9, 'choice'));
    expect(screen.getByLabelText('Compás de cuatro cuartos')).toBeTruthy();
    expect(screen.getByText('3')).toBeTruthy();
  });

  it.each(['lesson1', 'lesson2', 'mixed'] as const)(
    '%s: todos sus ejercicios se pintan, antes y después de corregir',
    async (set) => {
      for (const exercise of generatePractice('rests', 77, set)) {
        for (const revealed of [false, true]) {
          await show(exercise, revealed);
          expect(screen.toJSON()).not.toBeNull();
          await screen.unmount();
        }
      }
    },
  );
});
