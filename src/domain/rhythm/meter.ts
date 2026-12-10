import { figureById, FigureId, FIGURES, wholeDivisions } from './figures';

/**
 * Compases y métrica (Módulo 4). Un compás agrupa los pulsos de a N: el
 * primero de cada grupo es el fuerte. La cifra indicadora lo escribe con dos
 * números: el de arriba (numerador) dice cuántos pulsos tiene el compás y el
 * de abajo (denominador), qué figura vale un pulso.
 */
export interface Meter {
  /** El numerador: pulsos por compás. */
  readonly beats: number;
  /** La figura que vale un pulso (la que nombra el denominador). */
  readonly beatFigure: FigureId;
}

/** Los compases que enseña el módulo, con la negra como pulso. */
export const METERS = [
  { beats: 2, beatFigure: 'quarter' },
  { beats: 3, beatFigure: 'quarter' },
  { beats: 4, beatFigure: 'quarter' },
] as const satisfies readonly Meter[];

/**
 * El denominador: cuántas de la figura del pulso caben en una redonda
 * (redonda 1, blanca 2, negra 4, corchea 8, semicorchea 16). Por eso un 4
 * abajo significa "la negra vale un pulso".
 */
export function denominatorOf(meter: Meter): number {
  return wholeDivisions(figureById(meter.beatFigure));
}

/** La figura que nombra un denominador, o `null` si no es de las cinco que se enseñan. */
export function figureOfDenominator(denominator: number): FigureId | null {
  return FIGURES.find((figure) => wholeDivisions(figure) === denominator)?.id ?? null;
}

/** "3/4". */
export function meterLabel(meter: Meter): string {
  return `${meter.beats}/${denominatorOf(meter)}`;
}

/** Lo que dura un pulso del compás, en semicorcheas. */
export function beatUnitsOf(meter: Meter): number {
  return figureById(meter.beatFigure).units;
}

/** Lo que dura un compás entero, en semicorcheas. */
export function barUnitsOf(meter: Meter): number {
  return meter.beats * beatUnitsOf(meter);
}

/**
 * Cómo se acentúa cada pulso. El primero siempre es fuerte; en los compases
 * de cuatro, el tercero lleva un acento menor (semifuerte): "fuerte, débil,
 * semifuerte, débil". El resto es débil.
 */
export type BeatStrength = 'strong' | 'semiStrong' | 'weak';

/** La fuerza del pulso `beat` (desde 0) dentro de su compás; vale cualquier índice. */
export function beatStrength(meter: Meter, beat: number): BeatStrength {
  const inBar = beat % meter.beats;
  if (inBar === 0) return 'strong';
  if (meter.beats === 4 && inBar === 2) return 'semiStrong';
  return 'weak';
}

/** El número con que se cuenta el pulso `beat` (desde 0): vuelve a 1 en cada compás. */
export function beatCount(meter: Meter, beat: number): number {
  return (beat % meter.beats) + 1;
}
