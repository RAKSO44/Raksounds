import { isPracticePassed } from './progress';

/** Cómo terminó una tanda, en posiciones de la plantilla. */
export interface PracticeOutcome {
  /** Aciertos a la primera. */
  readonly correct: number;
  /** Falladas a la primera, se corrigieran o no: lo que se puede repasar. */
  readonly failed: readonly number[];
  /** De esas, las que se corrigieron en el momento. */
  readonly corrected: readonly number[];
}

/** El intento cuyos fallos se repasan, como quedó antes del repaso. */
export interface ReviewedAttempt {
  /** Las posiciones que se repasan. */
  readonly positions: readonly number[];
  /** Aciertos a la primera. */
  readonly score: number;
  /** Fallos que quedaron sin corregir. */
  readonly pending: readonly number[];
}

export interface AttemptResult {
  /** Aciertos a la primera del intento: un repaso no los cambia. */
  readonly score: number;
  /** Posiciones que siguen sin resolver. */
  readonly pending: readonly number[];
  /** Lo que el repaso recuperó (0 en un intento normal). */
  readonly gained: number;
  /** Resueltos, a la primera o corregidos. */
  readonly solved: number;
  readonly passed: boolean;
}

/**
 * El resultado de un intento de `total` ejercicios o, con `review`, del intento
 * que se repasó. En un repaso solo se recupera lo que seguía sin resolver, y
 * volver a fallar algo ya corregido no lo quita.
 */
export function attemptResult(
  total: number,
  { correct, failed, corrected }: PracticeOutcome,
  review: ReviewedAttempt | null = null,
): AttemptResult {
  const unsolved = failed.filter((position) => !corrected.includes(position));
  const pending =
    review === null
      ? unsolved
      : review.pending.filter(
          (position) => !review.positions.includes(position) || unsolved.includes(position),
        );
  const solved = total - pending.length;
  return {
    score: review === null ? correct : review.score,
    pending,
    gained: review === null ? 0 : review.pending.length - pending.length,
    solved,
    passed: isPracticePassed(solved, total),
  };
}
