import { figureById, FigureId, FIGURES, wholeDivisions } from './figures';

/**
 * Compases y métrica (Módulo 4). Un compás es un grupo de pulsos: el
 * primero de cada grupo es el fuerte. El indicador de compás lo escribe con
 * dos números: el de arriba (numerador) dice cuántos pulsos tiene el compás
 * y el de abajo (denominador), qué figura vale un pulso.
 */
export interface Meter {
  /** El numerador: pulsos por compás. */
  readonly beats: number;
  /** La figura que vale un pulso (la que nombra el denominador). */
  readonly beatFigure: FigureId;
}

export const THREE_FOUR: Meter = { beats: 3, beatFigure: 'quarter' };
/**
 * El 4/4: desde el Módulo 4 toda línea rítmica de la teoría lo lleva escrito
 * (ya se sabe leer el indicador de compás).
 */
export const FOUR_FOUR: Meter = { beats: 4, beatFigure: 'quarter' };
export const SIX_EIGHT: Meter = { beats: 6, beatFigure: 'eighth' };

/** Los dos con pulso de negra. */
export const QUARTER_METERS: readonly Meter[] = [THREE_FOUR, FOUR_FOUR];

/** Los compases más comunes, los que la app hace oír. */
export const METERS: readonly Meter[] = [...QUARTER_METERS, SIX_EIGHT];

/** Lo que el numerador puede valer en el selector del indicador de compás. */
export const MIN_BEATS = 1;
export const MAX_BEATS = 12;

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
 * de cuatro y de seis, el pulso de la mitad lleva un acento menor
 * (semifuerte): "fuerte, débil, semifuerte, débil" y "fuerte, débil, débil,
 * semifuerte, débil, débil". El resto es débil.
 */
export type BeatStrength = 'strong' | 'semiStrong' | 'weak';

/** La fuerza del pulso `beat` (desde 0) dentro de su compás; vale cualquier índice. */
export function beatStrength(meter: Meter, beat: number): BeatStrength {
  return strengthInBar(meter.beats, beat);
}

/** La fuerza del golpe `beat` (desde 0) en compases de `beatsPerBar` pulsos: solo importa el numerador. */
export function strengthInBar(beatsPerBar: number, beat: number): BeatStrength {
  const inBar = beat % beatsPerBar;
  if (inBar === 0) return 'strong';
  if ((beatsPerBar === 4 || beatsPerBar === 6) && inBar === beatsPerBar / 2) return 'semiStrong';
  return 'weak';
}

/** La fuerza de cada uno de `count` golpes seguidos, agrupados en compases de `beatsPerBar`. */
export function pulseStrengths(count: number, beatsPerBar: number): BeatStrength[] {
  return Array.from({ length: count }, (_, beat) => strengthInBar(beatsPerBar, beat));
}

/** El número con que se cuenta el pulso `beat` (desde 0): vuelve a 1 en cada compás. */
export function beatCount(meter: Meter, beat: number): number {
  return (beat % meter.beats) + 1;
}

const NUMBER_WORDS = [
  'uno',
  'dos',
  'tres',
  'cuatro',
  'cinco',
  'seis',
  'siete',
  'ocho',
  'nueve',
  'diez',
  'once',
  'doce',
] as const;

/** "cuatro" (de 1 a 12, los que caben en el numerador). */
export function numberWord(value: number): string {
  const word = NUMBER_WORDS[value - 1];
  if (word === undefined) throw new RangeError(`Sin nombre para ${value}`);
  return word;
}

/** Cómo se lee cada denominador, en singular y en plural ("un cuarto", "tres cuartos"). */
const DENOMINATOR_NAMES: Readonly<Record<number, readonly [string, string]>> = {
  1: ['entero', 'enteros'],
  2: ['medio', 'medios'],
  4: ['cuarto', 'cuartos'],
  8: ['octavo', 'octavos'],
  16: ['dieciseisavo', 'dieciseisavos'],
};

/**
 * Cómo se lee el indicador, como una fracción: 3/4 es "tres cuartos", 6/8
 * "seis octavos" y 1/4 "un cuarto". (También se oye "tres por cuatro"; el
 * módulo usa esta lectura.)
 */
export function meterReading(meter: Meter): string {
  const [one, many] = DENOMINATOR_NAMES[denominatorOf(meter)];
  return meter.beats === 1 ? `un ${one}` : `${numberWord(meter.beats)} ${many}`;
}
