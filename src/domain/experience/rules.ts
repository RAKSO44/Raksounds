import { isRoundCleared, roundOutcome } from '../ear-training';
import { isPracticePassed } from '../lessons';
import { ActivityRef, XpAward, XpConcept } from './activity';

/**
 * Cuánta experiencia da cada cosa (acordado con el usuario el 2026-12-23; tabla
 * y motivos en `docs/features/experience.md`). Cambiar un valor no altera lo ya
 * ganado: los puntos se guardan con cada actividad.
 */
export const XP = {
  theoryFirstTime: 5,
  /** Terminar una lección o una práctica; con la primera vez suma 15. */
  practiceBase: 5,
  practiceFirstTime: 10,
  mixedBase: 10,
  roundBase: 10,
  /** Ronda por debajo del 50 %. */
  roundFailedBase: 5,
  /** Superar un nivel (80 %) por primera vez. */
  levelFirstTime: 10,
  flawless: 5,
  accurate: 3,
  perCorrection: 1,
  /** Precisión + correcciones, si hubo errores: siempre menos que no fallar. */
  maxWithErrors: 4,
  /** Cada fallo resuelto en "Repasar fallos", y el tope por intento. */
  perReviewed: 1,
  maxReview: 5,
} as const;

export interface AttemptScore {
  readonly total: number;
  /** Aciertos a la primera. */
  readonly correct: number;
  /** "Casi" de la entonación (medio acierto). */
  readonly close: number;
  /** Fallos que se corrigieron. */
  readonly corrected: number;
}

function awards(points: Partial<Record<XpConcept, number>>): XpAward[] {
  const order: readonly XpConcept[] = ['Base', 'PrimeraVez', 'Precision', 'Correccion', 'Repaso'];
  return order
    .map((concept) => ({ concept, points: points[concept] ?? 0 }))
    .filter((award) => award.points > 0);
}

function accuracyOf({ total, correct, close }: AttemptScore): number {
  return total === 0 ? 0 : (correct + close / 2) / total;
}

function bonuses(score: AttemptScore): { Precision: number; Correccion: number } {
  if (score.total > 0 && score.correct === score.total) {
    return { Precision: XP.flawless, Correccion: 0 };
  }
  const precision = roundOutcome(accuracyOf(score)) === 'great' ? XP.accurate : 0;
  return {
    Precision: precision,
    Correccion: Math.min(score.corrected * XP.perCorrection, XP.maxWithErrors - precision),
  };
}

/** Puntos de una actividad terminada. `firstTimePaid`: ya se cobró su primera vez. */
export function xpForAttempt(
  ref: ActivityRef,
  score: AttemptScore,
  firstTimePaid: boolean,
): XpAward[] {
  switch (ref.type) {
    case 'theory':
      return awards({ PrimeraVez: firstTimePaid ? 0 : XP.theoryFirstTime });
    case 'practice': {
      if (ref.set === 'mixed') return awards({ Base: XP.mixedBase, ...bonuses(score) });
      // Repetir algo ya completado no lleva extras.
      if (firstTimePaid) return awards({ Base: XP.practiceBase });
      const completed = isPracticePassed(score.correct + score.corrected, score.total);
      return awards({
        Base: XP.practiceBase,
        PrimeraVez: completed ? XP.practiceFirstTime : 0,
        ...bonuses(score),
      });
    }
    case 'round': {
      const accuracy = accuracyOf(score);
      const cleared = ref.scope === 'all' && roundOutcome(accuracy) === 'great';
      return awards({
        Base: isRoundCleared(accuracy) ? XP.roundBase : XP.roundFailedBase,
        PrimeraVez: cleared && !firstTimePaid ? XP.levelFirstTime : 0,
        ...bonuses(score),
      });
    }
  }
}

export interface RetryContext {
  /** Fallos resueltos en este repaso, a la primera o al reintentar. */
  readonly solved: number;
  /** Fallos del intento que se repasa: lo más que se le puede pagar. */
  readonly errors: number;
  /** Con lo recuperado, la práctica queda completada. */
  readonly passed: boolean;
  /** La primera vez ya se cobró, antes o en este mismo intento. */
  readonly firstTimePaid: boolean;
  /** Lo que ya pagaron otros repasos del mismo intento. */
  readonly reviewPaid: number;
}

/**
 * Puntos de "Repasar fallos": uno por fallo resuelto, se hubiera corregido antes
 * o no, y la primera vez si con esto se completa.
 */
export function xpForRetry(retry: RetryContext): XpAward[] {
  const limit = Math.min(XP.maxReview, retry.errors);
  return awards({
    PrimeraVez: retry.passed && !retry.firstTimePaid ? XP.practiceFirstTime : 0,
    Repaso: Math.min(retry.solved * XP.perReviewed, Math.max(0, limit - retry.reviewPaid)),
  });
}
