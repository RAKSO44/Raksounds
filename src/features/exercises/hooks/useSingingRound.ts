import { useCallback, useEffect, useRef, useState } from 'react';

import { countReplays, LevelScope } from '@/domain/ear-training';
import { seededRandom } from '@/domain/random';
import { roundItems, RoundReview } from '@/domain/review';
import {
  createSingingRound,
  evaluateSinging,
  isSingingHit,
  SingingEvaluation,
  SingingExercise,
  SingingKind,
  SingingRecord,
  singingScore,
  singingTargetOf,
  SingingSummary,
  summarizeSingingRound,
} from '@/domain/singing';
import { useRoundProgress } from '@/shared/design-system';
import { hapticError, hapticSuccess } from '@/shared/haptics';

import { useSoundEffects } from './useSoundEffects';

/**
 * - `answering`: se puede escuchar la referencia y cantar.
 * - `revealed`: la toma ya se calificó; el botón de abajo dice "Continuar".
 * - `summary`: terminó la ronda.
 *
 * A diferencia de la identificación no hay paso de "Confirmar": la respuesta es
 * la propia toma, y se califica en cuanto el usuario deja de cantar (como en
 * los ejercicios de hablar de Duolingo).
 */
export type SingingPhase = 'answering' | 'revealed' | 'summary';

export interface SingingRound {
  exercise: SingingExercise | null;
  index: number;
  total: number;
  /** Ejercicios ya superados, para la barra. */
  completed: number;
  phase: SingingPhase;
  /** Solo tiene valor en `revealed`. */
  evaluation: SingingEvaluation | null;
  /** Solo tiene valor en `summary`. */
  summary: SingingSummary | null;
  /** Posiciones no afinadas a la primera (fallos y "casi"): lo que se puede repasar. */
  failed: readonly number[];
  /** Registra que sonó una tecla del ejercicio (ver `countReplays`). */
  registerListen: (key: string) => void;
  /** Califica la altura cantada (MIDI continuo). */
  submit: (sungMidi: number) => void;
  /** El reintento salió bien. Se anota y se celebra, pero la nota no cambia. */
  markCorrected: () => void;
  /** Pasa al siguiente ejercicio o, si era el último, al resumen. */
  advance: () => void;
}

interface RoundOptions {
  readonly kind: SingingKind;
  readonly levelNumber: number;
  readonly scope: LevelScope;
  /** La misma semilla da la misma ronda: así se repasan los mismos ejercicios. */
  readonly seed: number;
  /** Solo los fallos de una ronda anterior, en vez de una entera. */
  readonly review?: RoundReview | null;
}

export function useSingingRound({
  kind,
  levelNumber,
  scope,
  seed,
  review = null,
}: RoundOptions): SingingRound {
  // Se genera UNA vez: las preguntas no cambian por un repintado.
  const [exercises] = useState(() =>
    roundItems(
      createSingingRound({
        kind,
        levelNumber,
        scope,
        random: seededRandom(review?.from ?? seed),
      }),
      review,
    ),
  );

  const playEffect = useSoundEffects();

  const [index, setIndex] = useState(0);
  const [phase, setPhase] = useState<SingingPhase>('answering');
  const [evaluation, setEvaluation] = useState<SingingEvaluation | null>(null);
  const [corrected, setCorrected] = useState(false);
  const [summary, setSummary] = useState<SingingSummary | null>(null);
  const [failed, setFailed] = useState<readonly number[]>([]);

  const records = useRef<SingingRecord[]>([]);
  const startedAt = useRef(0);
  const listened = useRef<string[]>([]);
  useEffect(() => {
    startedAt.current = Date.now();
    listened.current = [];
  }, [index]);

  const item = exercises[index];
  const exercise = item?.exercise ?? null;
  // Un "casi" también mueve la barra: dio con la nota y suena a acierto.
  const { completed, finish } = useRoundProgress({
    index,
    total: exercises.length,
    solved: corrected || (evaluation !== null && singingScore(evaluation.verdict) > 0),
  });

  const registerListen = useCallback((key: string) => {
    listened.current.push(key);
  }, []);

  const submit = useCallback(
    (sungMidi: number) => {
      if (phase !== 'answering' || exercise === null) return;
      const result = evaluateSinging(exercise, sungMidi);

      records.current.push({
        target: singingTargetOf(exercise),
        verdict: result.verdict,
        centsOff: result.centsOff,
        elapsedMs: Date.now() - startedAt.current,
        replayCount: countReplays(listened.current),
        corrected: false,
      });
      if (!isSingingHit(result.verdict)) setFailed((previous) => [...previous, item.position]);

      // Un "casi" suma medio punto: dio con la nota, así que suena a acierto.
      if (singingScore(result.verdict) > 0) {
        hapticSuccess();
        playEffect('success');
      } else {
        hapticError();
        playEffect('error');
      }

      setEvaluation(result);
      setPhase('revealed');
    },
    [phase, exercise, item, playEffect],
  );

  const markCorrected = useCallback(() => {
    const last = records.current.length - 1;
    if (phase !== 'revealed' || last < 0) return;
    records.current[last] = { ...records.current[last], corrected: true };
    setCorrected(true);
    hapticSuccess();
    playEffect('success');
  }, [phase, playEffect]);

  const advance = useCallback(() => {
    if (phase !== 'revealed') return;

    if (index + 1 >= exercises.length) {
      finish(() => {
        setSummary(summarizeSingingRound(records.current));
        setPhase('summary');
      });
      return;
    }

    setIndex(index + 1);
    setEvaluation(null);
    setCorrected(false);
    setPhase('answering');
  }, [phase, index, exercises.length, finish]);

  return {
    exercise: phase === 'summary' ? null : exercise,
    index,
    total: exercises.length,
    completed,
    phase,
    evaluation,
    summary,
    failed,
    registerListen,
    submit,
    markCorrected,
    advance,
  };
}
