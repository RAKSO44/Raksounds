import { useCallback, useMemo, useRef, useState } from 'react';

import {
  generatePractice,
  generateRetry,
  generateVariant,
  isAnswerCorrect,
  LessonAnswer,
  LessonExercise,
  ModuleId,
  PracticeSetId,
} from '@/domain/lessons';

import { useLessonSounds } from './useLessonSounds';

/** Separa las semillas de una repetición y la siguiente (cada una prueba varias seguidas). */
const REPEAT_SEED_STEP = 1000;

export type PracticePhase = 'answering' | 'revealed';

export interface PracticeSession {
  exercises: readonly LessonExercise[];
  index: number;
  exercise: LessonExercise | null;
  phase: PracticePhase;
  /** Respuesta lista para corregir (la entrega la vista del ejercicio). */
  answer: LessonAnswer | null;
  /** Resultado del ejercicio en pantalla, tras corregir. */
  isCorrect: boolean | null;
  /** Ejercicios resueltos, contando los recuperados al repetirlos. */
  score: number;
  /** Fallos recuperados al repetirlos (solo en las lecciones). */
  recovered: number;
  /** Ejercicios que ya no van a volver: los resueltos y los TAP que agotaron su repetición. */
  settled: number;
  /** Ejercicios del intento, sin contar las repeticiones. */
  total: number;
  /** Ya se está repitiendo lo que falló (solo en las lecciones). */
  reviewing: boolean;
  /** Aciertos finales a la primera; `null` hasta responder el último. */
  finalScore: number | null;
  /** Posiciones de la plantilla falladas en esta tanda (para reintentarlas). */
  failed: readonly number[];
  setAnswer: (answer: LessonAnswer | null) => void;
  confirm: () => void;
  advance: () => void;
}

/**
 * Un intento de práctica: 15 ejercicios generados de una semilla al empezar.
 * Las preguntas no se regeneran mientras la pantalla vive: repintar no cambia
 * el ejercicio en curso. Qué es correcto lo decide el dominio
 * (`isAnswerCorrect`); aquí solo se avanza.
 *
 * En una lección (`set`), cada fallo añade al final otra versión de ese
 * ejercicio, y vuelve a añadirse hasta acertarla: la lección termina cuando no
 * queda nada por resolver. Tocar con el pulso es la excepción: vuelve UNA vez,
 * porque con audífonos inalámbricos puede fallar por el retraso del equipo y no
 * por quien toca, y nadie debe quedarse atascado ahí.
 */
export function usePracticeSession(
  moduleId: ModuleId,
  seed: number,
  /** Solo estas posiciones ("Reintentar fallos"); `null` = el intento entero. */
  retry: readonly number[] | null = null,
  /** La lección, en los módulos cuya práctica se divide en varias. */
  set: PracticeSetId | null = null,
): PracticeSession {
  const planned = useMemo(
    () =>
      retry === null ? generatePractice(moduleId, seed, set) : generateRetry(moduleId, seed, retry),
    [moduleId, seed, retry, set],
  );
  const [repeats, setRepeats] = useState<readonly LessonExercise[]>([]);
  const exercises = useMemo(() => [...planned, ...repeats], [planned, repeats]);
  const total = planned.length;
  const playEffect = useLessonSounds();

  const [index, setIndex] = useState(0);
  const [phase, setPhase] = useState<PracticePhase>('answering');
  const [answer, setAnswerState] = useState<LessonAnswer | null>(null);
  const [results, setResults] = useState<readonly boolean[]>([]);
  const [finalScore, setFinalScore] = useState<number | null>(null);

  const exercise = exercises[index] ?? null;
  const isCorrect = phase === 'revealed' ? (results[index] ?? null) : null;
  const score = results.filter(Boolean).length;
  const recovered = results.slice(total).filter(Boolean).length;
  const settled = results.filter(
    (correct, i) => correct || (i >= total && exercises[i].mechanic === 'tap'),
  ).length;
  const failed = useMemo(
    () => exercises.filter((_, i) => results[i] === false).map((e) => e.position),
    [exercises, results],
  );

  const setAnswer = useCallback(
    (next: LessonAnswer | null) => {
      if (phase === 'answering') setAnswerState(next);
    },
    [phase],
  );

  // El último ejercicio ya calificado: un segundo "Comprobar" no suena ni cuenta otra vez.
  const checked = useRef(-1);

  const confirm = useCallback(() => {
    if (exercise === null || answer === null || phase !== 'answering') return;
    if (checked.current === index) return;
    checked.current = index;
    const correct = isAnswerCorrect(exercise, answer);
    // Cada resultado va en SU posición: un doble toque en "Comprobar" (dos
    // llamadas en el mismo fotograma, antes de que cambie la fase) añadía
    // dos y desde ahí cada ejercicio mostraba el veredicto de otro.
    setResults((previous) => {
      const next = [...previous];
      next[index] = correct;
      return next;
    });
    const lastChance = exercise.mechanic === 'tap' && index >= total;
    if (!correct && set !== null && !lastChance) {
      // Cada repetición parte de otra semilla: `index` nunca se repite.
      const variantSeed = seed + (index + 1) * REPEAT_SEED_STEP;
      setRepeats((previous) => [
        ...previous,
        generateVariant(moduleId, set, exercise, variantSeed),
      ]);
    }
    setPhase('revealed');
    playEffect(correct ? 'success' : 'error');
  }, [exercise, answer, phase, index, total, playEffect, moduleId, set, seed]);

  const advance = useCallback(() => {
    if (phase !== 'revealed') return;
    if (index + 1 >= exercises.length) {
      setFinalScore(results.slice(0, total).filter(Boolean).length);
      return;
    }
    setIndex(index + 1);
    setAnswerState(null);
    setPhase('answering');
  }, [phase, index, exercises.length, results, total]);

  return {
    exercises,
    index,
    exercise,
    phase,
    answer,
    isCorrect,
    score,
    recovered,
    settled,
    total,
    reviewing: index >= total,
    finalScore,
    failed,
    setAnswer,
    confirm,
    advance,
  };
}
