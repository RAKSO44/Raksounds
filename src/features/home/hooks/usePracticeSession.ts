import { useCallback, useMemo, useRef, useState } from 'react';

import {
  generatePractice,
  generateReview,
  isAnswerCorrect,
  LessonAnswer,
  LessonExercise,
  ModuleId,
  PracticeSetId,
} from '@/domain/lessons';
import { useRoundProgress, useSkipGuard } from '@/shared/design-system';

import { useLessonSounds } from './useLessonSounds';

export type PracticePhase = 'answering' | 'revealed';

/** Repasar los fallos de un intento: qué posiciones y de qué semilla salieron. */
export interface PracticeReview {
  readonly positions: readonly number[];
  readonly from: number;
}

/** Cómo terminó la tanda, en posiciones de la plantilla. */
export interface PracticeOutcome {
  /** Aciertos a la primera. */
  readonly correct: number;
  /** Falladas a la primera, se corrigieran o no: lo que se puede repasar. */
  readonly failed: readonly number[];
  /** De esas, las que se corrigieron en el momento. */
  readonly corrected: readonly number[];
}

export interface PracticeSession {
  exercises: readonly LessonExercise[];
  index: number;
  exercise: LessonExercise | null;
  /** Vez que se intenta el ejercicio en pantalla (0 = la primera). */
  attempt: number;
  phase: PracticePhase;
  /** Respuesta lista para corregir (la entrega la vista del ejercicio). */
  answer: LessonAnswer | null;
  /** Resultado del ejercicio en pantalla, tras corregir. */
  isCorrect: boolean | null;
  /** Ejercicios ya superados, para la barra. */
  completed: number;
  /** Todo respondido: solo falta que la barra termine de llenarse. */
  ending: boolean;
  /** `null` hasta terminar. */
  outcome: PracticeOutcome | null;
  setAnswer: (answer: LessonAnswer | null) => void;
  confirm: () => void;
  /** Vuelve a intentar el ejercicio fallado, las veces que haga falta. */
  retry: () => void;
  /** Pasa al siguiente, también si el fallo queda sin corregir. */
  advance: () => void;
}

/**
 * Un intento de práctica: los ejercicios se generan de una semilla al empezar y
 * no cambian mientras la pantalla vive. Qué es correcto lo decide el dominio
 * (`isAnswerCorrect`); aquí solo se avanza.
 *
 * Un fallo se puede corregir ahí mismo (el MISMO ejercicio, sin límite de
 * veces) o dejar atrás: la tanda avanza igual y nunca se alarga. A la primera
 * solo cuenta el primer intento.
 */
export function usePracticeSession(
  moduleId: ModuleId,
  seed: number,
  /** La lección, en los módulos cuya práctica se divide en varias. */
  set: PracticeSetId | null = null,
  /** Solo los fallos de un intento anterior, con otras preguntas. */
  review: PracticeReview | null = null,
): PracticeSession {
  const exercises = useMemo(
    () =>
      review === null
        ? generatePractice(moduleId, seed, set)
        : generateReview({ id: moduleId, set, seed, ...review }),
    [moduleId, seed, set, review],
  );
  const skipGuard = useSkipGuard();
  const playEffect = useLessonSounds();

  const [index, setIndex] = useState(0);
  const [attempt, setAttempt] = useState(0);
  const [phase, setPhase] = useState<PracticePhase>('answering');
  const [answer, setAnswerState] = useState<LessonAnswer | null>(null);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  const [failed, setFailed] = useState<readonly number[]>([]);
  const [corrected, setCorrected] = useState<readonly number[]>([]);
  const [outcome, setOutcome] = useState<PracticeOutcome | null>(null);

  const exercise = exercises[index] ?? null;
  const total = exercises.length;
  const { completed, ending, finish } = useRoundProgress({
    index,
    total,
    solved: isCorrect === true,
  });

  const setAnswer = useCallback(
    (next: LessonAnswer | null) => {
      if (phase === 'answering') setAnswerState(next);
    },
    [phase],
  );

  // Lo último ya calificado: un doble toque en "Comprobar" (dos llamadas antes
  // de que cambie la fase) no suena ni cuenta otra vez.
  const checked = useRef('');

  const confirm = useCallback(() => {
    if (exercise === null || answer === null || phase !== 'answering' || ending) return;
    const key = `${index}-${attempt}`;
    if (checked.current === key) return;
    checked.current = key;
    const correct = isAnswerCorrect(exercise, answer);
    const { position } = exercise;
    if (attempt === 0 && !correct) setFailed((previous) => [...previous, position]);
    if (attempt > 0 && correct) setCorrected((previous) => [...previous, position]);
    setIsCorrect(correct);
    setPhase('revealed');
    playEffect(correct ? 'success' : 'error');
  }, [exercise, answer, phase, ending, index, attempt, playEffect]);

  const clear = useCallback(() => {
    setAnswerState(null);
    setIsCorrect(null);
    setPhase('answering');
  }, []);

  const retry = useCallback(() => {
    if (isCorrect !== false || ending) return;
    skipGuard.arm();
    setAttempt(attempt + 1);
    clear();
  }, [isCorrect, ending, attempt, clear, skipGuard]);

  const advance = useCallback(() => {
    // Sin responder solo se puede dejar atrás un reintento.
    if (ending || (phase === 'answering' && (attempt === 0 || skipGuard.isArmed()))) return;
    if (index + 1 >= total) {
      finish(() => setOutcome({ correct: total - failed.length, failed, corrected }));
      return;
    }
    setIndex(index + 1);
    setAttempt(0);
    clear();
  }, [ending, phase, attempt, index, total, finish, failed, corrected, clear, skipGuard]);

  return {
    exercises,
    index,
    exercise,
    attempt,
    phase,
    answer,
    isCorrect,
    completed,
    ending,
    outcome,
    setAnswer,
    confirm,
    retry,
    advance,
  };
}
