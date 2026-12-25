import { act, renderHook, waitFor } from '@testing-library/react-native';

import { levelByNumber, EXERCISE_LEVELS } from '@/domain/ear-training';

import { useExerciseRound } from '../useExerciseRound';
import { useSingingRound } from '../useSingingRound';

const mockFeedback = jest.fn();
jest.mock('../useSoundEffects', () => ({ useAnswerFeedback: () => mockFeedback }));

beforeEach(() => mockFeedback.mockClear());

// Dos llamadas en el mismo `act` son dos toques antes de que React repinte.
describe('un doble toque al responder cuenta una sola vez', () => {
  it('en una ronda de oído', async () => {
    const level = levelByNumber(1) ?? EXERCISE_LEVELS[0];
    // Solo el primer ejercicio: el resumen dice cuántas respuestas se guardaron.
    const review = { positions: [1], from: 5 };
    const { result } = await renderHook(() =>
      useExerciseRound({ kind: 'interval', level, seed: 5, review }),
    );
    const wrong = level.intervals.find((id) => id !== result.current.exercise?.answer);
    await act(() => result.current.select(wrong ?? level.intervals[0]));
    await act(() => {
      result.current.confirm();
      result.current.confirm();
    });
    expect(mockFeedback).toHaveBeenCalledTimes(1);
    expect(result.current.failed).toEqual([1]);
    await act(() => result.current.advance());
    await waitFor(() => expect(result.current.summary?.total).toBe(1));
  });

  it('en una ronda de canto', async () => {
    const review = { positions: [1], from: 5 };
    const { result } = await renderHook(() =>
      useSingingRound({ kind: 'singInterval', levelNumber: 1, scope: 'all', seed: 5, review }),
    );
    const target = result.current.exercise?.targetMidi ?? 0;
    await act(() => {
      result.current.submit(target);
      result.current.submit(target);
    });
    expect(mockFeedback).toHaveBeenCalledTimes(1);
    await act(() => result.current.advance());
    await waitFor(() => expect(result.current.summary?.total).toBe(1));
  });
});
