import { act, renderHook, waitFor } from '@testing-library/react-native';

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
    // El acierto movió la barra al comprobar; el fallo no la mueve todavía.
    expect(result.current.completed).toBe(1);
  });

  /** Una lección con atajos para responder. */
  async function lesson() {
    const { result } = await renderHook(() => usePracticeSession('figures', 11, 'lesson1'));
    const check = async (value: LessonAnswer) => {
      await act(() => result.current.setAnswer(value));
      await act(() => result.current.confirm());
    };
    const next = () => act(() => result.current.advance());
    const right = () => {
      if (result.current.exercise === null) throw new Error();
      return rightAnswer(result.current.exercise);
    };
    return { result, check, next, right };
  }
  const WRONG: LessonAnswer = { kind: 'option', id: 'ninguna' };

  it('un fallo se reintenta ahí mismo las veces que haga falta, con el mismo ejercicio', async () => {
    const { result, check, next, right } = await lesson();
    const failed = result.current.exercise;
    for (let i = 0; i < 3; i += 1) {
      await check(WRONG);
      expect(result.current.isCorrect).toBe(false);
      expect(result.current.completed).toBe(0);
      await act(() => result.current.retry());
      expect(result.current).toMatchObject({ phase: 'answering', answer: null, attempt: i + 1 });
      expect(result.current.exercise).toBe(failed);
    }
    await check(right());
    expect(result.current).toMatchObject({ isCorrect: true, completed: 1 });

    await next();
    expect(result.current).toMatchObject({ index: 1, attempt: 0, completed: 1 });
    while (result.current.outcome === null) {
      await check(right());
      await next();
    }
    // La lección no se alarga, y corregir no lo vuelve un acierto a la primera.
    expect(result.current.exercises).toHaveLength(12);
    expect(result.current.outcome).toEqual({ correct: 11, failed: [1], corrected: [1] });
  });

  it('corregir es opcional: se puede seguir sin reintentar o a mitad de un reintento', async () => {
    const { result, check, next } = await lesson();
    await next(); // sin responder no se puede saltar
    expect(result.current.index).toBe(0);

    await check(WRONG);
    await next();
    expect(result.current).toMatchObject({ index: 1, completed: 1 });

    await check(WRONG);
    await act(() => result.current.retry());
    await next(); // el segundo golpe de un doble toque en "Reintentar"
    expect(result.current).toMatchObject({ index: 1, attempt: 1 });
    await act(() => new Promise((resolve) => setTimeout(resolve, 400)));
    await next();
    expect(result.current).toMatchObject({ index: 2, completed: 2, phase: 'answering' });
  });

  it('la barra se llena al acertar el último, y el resultado sale en el acto', async () => {
    const { result, check, next, right } = await lesson();
    for (let i = 0; i < 11; i += 1) {
      await check(right());
      await next();
    }
    expect(result.current.completed).toBe(11);
    await check(right());
    expect(result.current.completed).toBe(12);
    await next();
    expect(result.current.outcome).toEqual({ correct: 12, failed: [], corrected: [] });
  });

  it('si el último queda fallado, la barra se llena antes de mostrar el resultado', async () => {
    const { result, check, next, right } = await lesson();
    for (let i = 0; i < 11; i += 1) {
      await check(right());
      await next();
    }
    await check(WRONG);
    expect(result.current.completed).toBe(11);
    await next();
    expect(result.current).toMatchObject({ completed: 12, ending: true, outcome: null });
    // Mientras se llena ya no se puede volver atrás.
    await act(() => result.current.retry());
    expect(result.current.attempt).toBe(0);
    await waitFor(() => expect(result.current.outcome?.failed).toEqual([12]));
  });

  it('un repaso trae solo lo fallado y también se corrige en el momento', async () => {
    const review = { positions: [1, 4], from: 11, score: 9, pending: [1, 4] };
    const { result } = await renderHook(() => usePracticeSession('figures', 99, 'lesson1', review));
    expect(result.current.exercises.map(({ position }) => position)).toEqual([1, 4]);
    await act(() => result.current.setAnswer(WRONG));
    await act(() => result.current.confirm());
    await act(() => result.current.retry());
    expect(result.current).toMatchObject({ index: 0, attempt: 1, phase: 'answering' });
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
