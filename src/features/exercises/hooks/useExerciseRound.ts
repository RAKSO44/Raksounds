import { useCallback, useEffect, useRef, useState } from 'react';

import { AnswerRecord, countReplays, createRound, Exercise, ExerciseLevel, ExerciseKind, IntervalId, RoundSummary, summarizeRound } from '@/domain/ear-training';
import { seededRandom } from '@/domain/random';
import { roundItems, RoundReview } from '@/domain/review';
import { useRoundProgress, useSkipGuard } from '@/shared/design-system';
import { hapticError, hapticSuccess } from '@/shared/haptics';

import { useSoundEffects } from './useSoundEffects';

/**
 * Estado de una ronda de ejercicios.
 *
 * - `answering`: el usuario puede sonar notas y elegir opción.
 * - `revealed`: ya confirmó; se ve la corrección y el botón dice "Continuar".
 * - `summary`: se acabaron los ejercicios y se muestra el resumen.
 */
export type RoundPhase = 'answering' | 'revealed' | 'summary';

export interface ExerciseRound {
  /** Ejercicio en curso, o `null` cuando la ronda ya terminó. */
  exercise: Exercise | null;
  /** Posición del ejercicio actual (0-based). */
  index: number;
  total: number;
  phase: RoundPhase;
  /** Opción marcada por el usuario; `null` mientras no elija ninguna. */
  selected: IntervalId | null;
  /** Vez que se intenta el ejercicio en curso (0 = la primera). */
  attempt: number;
  /** Ejercicios ya superados, para la barra. */
  completed: number;
  /** Solo tiene valor en `revealed`. */
  isCorrect: boolean | null;
  /** Solo tiene valor en `summary`. */
  summary: RoundSummary | null;
  /** Posiciones falladas a la primera, se corrigieran o no: lo que se puede repasar. */
  failed: readonly number[];
  select: (interval: IntervalId) => void;
  /**
   * Registra que SONÓ una nota del ejercicio en curso, identificada por la
   * tecla que la disparó. Cuáles de esas escuchas son repeticiones lo decide
   * `countReplays`: la primera vez de cada tecla no cuenta.
   */
  registerListen: (key: string) => void;
  /** Corrige la respuesta elegida. No hace nada sin selección. */
  confirm: () => void;
  /** Vuelve a intentar el fallado, sin límite. No cambia la nota. */
  retry: () => void;
  /** Pasa al siguiente (también a mitad de un reintento) o, si era el último, al resumen. */
  advance: () => void;
}

interface RoundOptions {
  readonly kind: ExerciseKind;
  readonly level: ExerciseLevel;
  /** La misma semilla da la misma ronda: así se repasan los mismos ejercicios. */
  readonly seed: number;
  /** Solo los fallos de una ronda anterior, en vez de una entera. */
  readonly review?: RoundReview | null;
}

export function useExerciseRound({
  kind,
  level,
  seed,
  review = null,
}: RoundOptions): ExerciseRound {
  // La ronda se genera UNA vez: el usuario no debe ver cambiar las preguntas
  // por un repintado.
  const [exercises] = useState(() =>
    roundItems(createRound({ kind, level, random: seededRandom(review?.from ?? seed) }), review),
  );
  const skipGuard = useSkipGuard();
  const playEffect = useSoundEffects();

  const [index, setIndex] = useState(0);
  const [attempt, setAttempt] = useState(0);
  const [phase, setPhase] = useState<RoundPhase>('answering');
  const [selected, setSelected] = useState<IntervalId | null>(null);
  const [summary, setSummary] = useState<RoundSummary | null>(null);
  const [failed, setFailed] = useState<readonly number[]>([]);

  // Las respuestas no se pintan hasta el resumen, así que viven en un ref.
  const answers = useRef<AnswerRecord[]>([]);
  // Cuándo apareció el ejercicio actual. Se sella en un efecto (no durante el
  // render) porque leer el reloj al renderizar daría un tiempo distinto en cada
  // repintado; además así el cronómetro se reinicia solo al cambiar de
  // ejercicio, incluido el primero.
  const startedAt = useRef(0);
  // Teclas que han sonado en el ejercicio en curso, en orden. Es un ref por lo
  // mismo que las respuestas: sonar una nota no repinta nada. Cuántas de esas
  // escuchas son repeticiones lo decide el dominio, no este hook.
  const listened = useRef<string[]>([]);
  useEffect(() => {
    startedAt.current = Date.now();
    listened.current = [];
  }, [index]);

  const item = exercises[index];
  const exercise = item?.exercise ?? null;
  const isCorrect = phase === 'revealed' && exercise !== null ? selected === exercise.answer : null;
  const { completed, ending, finish } = useRoundProgress({
    index,
    total: exercises.length,
    solved: isCorrect === true,
  });

  const select = useCallback(
    (interval: IntervalId) => {
      // Elegir después de confirmar no debe alterar la corrección ya mostrada.
      if (phase !== 'answering') return;
      setSelected(interval);
    },
    [phase],
  );

  const registerListen = useCallback((key: string) => {
    listened.current.push(key);
  }, []);

  const confirm = useCallback(() => {
    if (phase !== 'answering' || selected === null || exercise === null || ending) return;

    // La nota, el tiempo y las repeticiones son los del primer intento.
    if (attempt === 0) {
      answers.current.push({
        kind: exercise.kind,
        answer: exercise.answer,
        chosen: selected,
        elapsedMs: Date.now() - startedAt.current,
        replayCount: countReplays(listened.current),
        corrected: false,
      });
      if (selected !== exercise.answer) setFailed((previous) => [...previous, item.position]);
    } else if (selected === exercise.answer) {
      const last = answers.current.length - 1;
      answers.current[last] = { ...answers.current[last], corrected: true };
    }

    if (selected === exercise.answer) {
      hapticSuccess();
      playEffect('success');
    } else {
      hapticError();
      playEffect('error');
    }

    setPhase('revealed');
  }, [phase, selected, exercise, item, attempt, ending, playEffect]);

  const retry = useCallback(() => {
    if (isCorrect !== false || ending) return;
    skipGuard.arm();
    setAttempt(attempt + 1);
    setSelected(null);
    setPhase('answering');
  }, [isCorrect, ending, attempt, skipGuard]);

  const advance = useCallback(() => {
    // Sin responder solo se puede dejar atrás un reintento.
    if (
      ending ||
      phase === 'summary' ||
      (phase === 'answering' && (attempt === 0 || skipGuard.isArmed()))
    )
      return;

    if (index + 1 >= exercises.length) {
      finish(() => {
        setSummary(summarizeRound(answers.current));
        setPhase('summary');
      });
      return;
    }

    setIndex(index + 1);
    setAttempt(0);
    setSelected(null);
    setPhase('answering');
  }, [phase, ending, attempt, index, exercises.length, finish, skipGuard]);

  return {
    exercise: phase === 'summary' ? null : exercise,
    index,
    total: exercises.length,
    attempt,
    completed,
    phase,
    selected,
    isCorrect,
    summary,
    failed,
    select,
    registerListen,
    confirm,
    retry,
    advance,
  };
}
