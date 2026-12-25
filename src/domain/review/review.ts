/**
 * Repasar los fallos de una ronda. Las posiciones (desde 1) viajan por la ruta
 * como "2,9"; con la semilla de la ronda bastan para recuperar los MISMOS
 * ejercicios.
 */

/** "3,7,9" → [3, 7, 9]; vacío o ausente → []. */
export function parsePositions(raw: string | undefined): number[] {
  return (raw ?? '')
    .split(',')
    .map(Number)
    .filter((n) => Number.isInteger(n) && n > 0);
}

/** Lo que se repasa de una ronda. */
export interface RoundReview {
  /** La semilla de la que salió la ronda. */
  readonly from: number;
  /** Las posiciones falladas. */
  readonly positions: readonly number[];
}

/** El repaso que pide la ruta, o `null` si es una ronda normal. */
export function parseRoundReview(
  positions: string | undefined,
  from: string | undefined,
): RoundReview | null {
  const parsed = parsePositions(positions);
  return parsed.length === 0 ? null : { positions: parsed, from: Number(from) || 0 };
}

export interface RoundItem<E> {
  /** Posición en la ronda original, para poder repasarla otra vez. */
  readonly position: number;
  readonly exercise: E;
}

/** Los ejercicios de la ronda con su posición; en un repaso, solo los fallados. */
export function roundItems<E>(
  exercises: readonly E[],
  review: RoundReview | null,
): readonly RoundItem<E>[] {
  const items = exercises.map((exercise, index) => ({ position: index + 1, exercise }));
  return review === null
    ? items
    : items.filter(({ position }) => review.positions.includes(position));
}
