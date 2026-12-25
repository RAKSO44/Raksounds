import { act, renderHook } from '@testing-library/react-native';

import { LessonAnswer, LessonExercise } from '@/domain/lessons';

import { usePracticeSession } from '../usePracticeSession';

const mockPlayEffect = jest.fn();
jest.mock('../useLessonSounds', () => ({ useLessonSounds: () => mockPlayEffect }));

describe('usePracticeSession', () => {
  it('un doble toque en "Comprobar" califica una sola vez y no corre los veredictos', async () => {
    const { result } = await renderHook(() => usePracticeSession('figures', 11));

    const first = result.current.exercise;
    if (first?.mechanic !== 'choice') throw new Error();
    await act(() => result.current.setAnswer({ kind: 'option', id: first.answer }));
    await act(() => {
      // Las dos llamadas comparten el mismo render: la fase aún no cambió.
      result.current.confirm();
      result.current.confirm();
    });
    expect(result.current.isCorrect).toBe(true);
    expect(mockPlayEffect).toHaveBeenCalledTimes(1);

    await act(() => result.current.advance());
    const second = result.current.exercise;
    if (second?.mechanic !== 'choice') throw new Error();
    const wrong = second.options.find((option) => option.id !== second.answer);
    if (wrong === undefined) throw new Error();
    await act(() => result.current.setAnswer({ kind: 'option', id: wrong.id }));
    await act(() => result.current.confirm());

    expect(result.current.isCorrect).toBe(false);
    expect(result.current.score).toBe(1);
    expect(result.current.failed).toEqual([2]);
  });

  it('en una lección, el fallo vuelve al final hasta acertarlo y no cuenta a la primera', async () => {
    const { result } = await renderHook(() => usePracticeSession('figures', 11, null, 'lesson1'));
    const answer = async (value: LessonAnswer) => {
      await act(() => result.current.setAnswer(value));
      await act(() => result.current.confirm());
      await act(() => result.current.advance());
    };
    const wrong: LessonAnswer = { kind: 'option', id: 'ninguna' };
    const current = () => {
      if (result.current.exercise === null) throw new Error();
      return result.current.exercise;
    };

    await answer(wrong); // el 1, fallado
    expect(result.current.exercises).toHaveLength(13);
    while (!result.current.reviewing) await answer(rightAnswer(current()));
    expect(result.current.score).toBe(11);
    expect(current().position).toBe(1);

    await answer(wrong); // se vuelve a fallar: vuelve otra vez
    expect(result.current.finalScore).toBeNull();
    expect(current().position).toBe(1);
    await answer(rightAnswer(current()));

    expect(result.current.score).toBe(result.current.total);
    expect(result.current.finalScore).toBe(11);
  });

  it('tocar con el pulso vuelve una sola vez: fallarlo otra vez no atasca la lección', async () => {
    const { result } = await renderHook(() => usePracticeSession('meter', 11, null, 'lesson1'));
    const answer = async (value: LessonAnswer) => {
      await act(() => result.current.setAnswer(value));
      await act(() => result.current.confirm());
      await act(() => result.current.advance());
    };
    const miss: LessonAnswer = { kind: 'tap', passed: false };
    while (!result.current.reviewing) {
      const exercise = result.current.exercise;
      if (exercise === null) throw new Error();
      await answer(exercise.mechanic === 'tap' ? miss : rightAnswer(exercise));
    }
    expect(result.current.exercises).toHaveLength(14);

    await answer(miss);
    await answer({ kind: 'tap', passed: true });

    expect(result.current.exercises).toHaveLength(14);
    expect(result.current.finalScore).toBe(10);
    expect(result.current.recovered).toBe(1);
    // La barra de progreso termina llena igual.
    expect(result.current.settled).toBe(result.current.total);
  });
});

function rightAnswer(exercise: LessonExercise): LessonAnswer {
  switch (exercise.mechanic) {
    case 'choice':
    case 'clip-choice':
      return { kind: 'option', id: exercise.answer };
    case 'sequence':
      return { kind: 'sequence', ids: exercise.answer };
    case 'fill-bar':
      return { kind: 'bar', figures: exercise.example };
    case 'place-bars':
      return { kind: 'bar-lines', at: exercise.answer };
    default:
      throw new Error(exercise.mechanic);
  }
}
