import { ReactNode } from 'react';
import { fireEvent, render, screen, userEvent, waitFor } from '@testing-library/react-native';

import { generatePractice, LessonExercise, meterClip, PracticeSetId } from '@/domain/lessons';
import { beatStrength, figureById, METERS, writtenFigure } from '@/domain/rhythm';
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

const at = (set: PracticeSetId, position: number, id: 'meter' | 'sixEight' = 'meter') =>
  generatePractice(id, 2024, set)[position - 1];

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

describe('ejercicios del Módulo 4', () => {
  it('poner las barras: tocar un sitio la pone y volver a tocarlo la quita', async () => {
    const user = userEvent.setup();
    const onAnswer = await show(at('lesson1', 7));
    await user.press(screen.getByLabelText('Barra después del 3'));
    expect(onAnswer).toHaveBeenLastCalledWith({ kind: 'bar-lines', at: [12] });
    await user.press(screen.getByLabelText('Barra después del 6'));
    expect(onAnswer).toHaveBeenLastCalledWith({ kind: 'bar-lines', at: [12, 24] });
    await user.press(screen.getByLabelText('Barra después del 3'));
    await user.press(screen.getByLabelText('Barra después del 6'));
    expect(onAnswer).toHaveBeenLastCalledWith(null);
  });

  it('poner las barras leyendo: solo se escucha al corregir', async () => {
    await show(at('lesson1', 7));
    expect(screen.queryByLabelText('Escuchar la barra')).toBeNull();
    await screen.unmount();
    await show(at('lesson1', 7), true);
    expect(screen.getByLabelText('Escuchar la barra')).toBeTruthy();
    expect(screen.getByLabelText('Barra después del 3')).toBeDisabled();
    expect(screen.getByLabelText('Barra después del 3')).toBeSelected();
  });

  it('poner las barras de oído: se escucha antes de responder', async () => {
    const user = userEvent.setup();
    await show(at('mixed', 10));
    await user.press(screen.getByLabelText('Escuchar la barra'));
    expect(player.play).toHaveBeenCalledTimes(1);
  });

  it('marcar el pulso fuerte: el metrónomo suena por compases', async () => {
    const { metronome } = jest.requireMock('@/infrastructure/audio/metronome') as {
      metronome: { loop: jest.Mock };
    };
    metronome.loop.mockClear();
    await show(at('lesson1', 5, 'sixEight'));
    await waitFor(() => expect(metronome.loop).toHaveBeenCalledTimes(1));
    const { strengthOf } = metronome.loop.mock.calls[0][0];
    const beats = [0, 1, 2, 3, 4, 5, 6];
    expect(beats.map(strengthOf)).toEqual(beats.map((beat) => beatStrength(METERS[2], beat)));
    expect(screen.getByText(/toca 4 veces, en el 1 y en el 4/)).toBeTruthy();
    expect(screen.getByLabelText('La cuenta: compases de 6 pulsos')).toBeTruthy();
  });

  it('la cuenta con un hueco: el número sale al corregir', async () => {
    await show(at('lesson1', 4));
    expect(screen.getByText('?')).toBeTruthy();
    await screen.unmount();
    await show(at('lesson1', 4), true);
    expect(screen.queryByText('?')).toBeNull();
  });

  it('¿qué indicador lleva?: se escribe recién al corregir', async () => {
    await show(at('lesson2', 5));
    expect(screen.queryByLabelText(/^Compás de/)).toBeNull();
    await screen.unmount();
    await show(at('lesson2', 5), true);
    expect(screen.getByLabelText(/^Compás de/)).toBeTruthy();
  });

  it('llenar un 6/8: lleva su indicador, suena con pulso de corchea y se entrega lleno', async () => {
    const user = userEvent.setup();
    const exercise = at('lesson1', 7, 'sixEight');
    if (exercise.mechanic !== 'fill-bar') throw new Error();
    const onAnswer = await show(exercise);
    expect(screen.getByLabelText('Compás de seis octavos')).toBeTruthy();
    expect(screen.queryByLabelText('La barra dura una redonda')).toBeNull();
    for (const id of exercise.example.slice(exercise.given.length)) {
      await user.press(
        screen.getByLabelText(
          `${figureById(writtenFigure(id)).name}. Toca para ponerla en la barra`,
        ),
      );
      expect(player.play).toHaveBeenLastCalledWith(meterClip(METERS[2], [id]), expect.anything());
    }
    expect(onAnswer).toHaveBeenLastCalledWith({ kind: 'bar', figures: exercise.example });
  });

  it.each([
    ['meter', 'lesson1'],
    ['meter', 'lesson2'],
    ['meter', 'mixed'],
    ['sixEight', 'lesson1'],
    ['sixEight', 'mixed'],
  ] as const)(
    '%s, %s: todos sus ejercicios se pintan, antes y después de corregir',
    async (id, set) => {
      for (const exercise of generatePractice(id, 77, set)) {
        for (const revealed of [false, true]) {
          await show(exercise, revealed);
          expect(screen.toJSON()).not.toBeNull();
          await screen.unmount();
        }
      }
    },
  );
});
