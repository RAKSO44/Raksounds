import {
  figureBeats,
  figureById,
  FigureId,
  FOUR_FOUR,
  noteItem,
  QUARTER_UNITS,
  RhythmFigure,
  RhythmItem,
  sounds,
  totalUnits,
} from '../rhythm';
import { Clip, ClipNote, PULSE_TAIL_MS } from './clip';
import { beatIntervalMs } from './tempo';

/**
 * Datos del Módulo 3 (figuras musicales).
 *
 * Tempo de TODO lo que suena en el módulo, con la negra como un pulso. A 72
 * BPM la semicorchea dura ~208 ms (cuatro por pulso, sin sonar atropelladas)
 * y la redonda ~3,3 s (se oye entera sin hacerse eterna). Va por su cuenta
 * del pulso del Módulo 2 (80 BPM): a 80 las semicorcheas sonaban apuradas.
 */
export const FIGURE_DEMO_BPM = 72;

/** DO central: la misma altura para todas, porque lo que cambia es la duración. */
export const FIGURE_DEMO_MIDI = 60;

export function figureClip(figure: RhythmFigure, bpm: number = FIGURE_DEMO_BPM): Clip {
  return rhythmClip([figure.id], { bpm });
}

export interface RhythmClipOptions {
  bpm?: number;
  /**
   * El pulso suena de fondo mientras duran las notas (un golpe por negra,
   * desde la primera nota). Es lo que da la referencia: "una negra = un
   * pulso".
   */
  pulse?: boolean;
}

export interface ItemsClipOptions extends RhythmClipOptions {
  /**
   * Lo que dura la línea entera, en semicorcheas, si es más que lo escrito:
   * lo que sobra se oye como silencio (con el pulso, si lo lleva).
   */
  lengthUnits?: number;
  /** Golpes por compás: el primero de cada uno, acentuado (ver `Clip.beatsPerBar`). */
  beatsPerBar?: number;
  /**
   * Lo que vale un golpe del pulso, en semicorcheas: la negra (4) si no se
   * dice. En 6/8 el pulso es la corchea (2): cada corchea dura un golpe.
   */
  pulseUnits?: number;
  /**
   * Antes de la primera nota suena un compás entero de pulsos solos (con
   * `pulse` y `beatsPerBar`): da el tempo y dónde cae el primer pulso.
   */
  countIn?: boolean;
  /**
   * Al terminar lo escrito suena un pulso más, solo: marca dónde ACABA la
   * última nota (con `pulse`). Sin él, una corchea al final no se distingue
   * de una más larga: no hay nada después con qué medirla.
   */
  closingBeat?: boolean;
}

/**
 * Figuras seguidas, cada una sonando EXACTAMENTE lo que vale (una semicorchea
 * a 72 BPM, ~208 ms; una redonda, ~3,3 s), una pegada a la otra: lo que se
 * oye entre dos notas es el ataque de la siguiente, nunca un silencio.
 */
export function rhythmClip(figures: readonly FigureId[], options: RhythmClipOptions = {}): Clip {
  return itemsClip(
    figures.map((figure) => noteItem(figure)),
    options,
  );
}

/**
 * Lo escrito con silencios, puntillos y ligaduras (Módulos 5 y 6): cada SONIDO es
 * una nota que dura todo lo que vale, puntillo y notas ligadas incluidas (la
 * ligada no se vuelve a tocar); un silencio deja pasar su tiempo sin sonar.
 * El pulso, si lo lleva, sigue de principio a fin, también en los silencios.
 */
export function itemsClip(
  items: readonly RhythmItem[],
  {
    bpm = FIGURE_DEMO_BPM,
    pulse = false,
    lengthUnits = 0,
    beatsPerBar,
    pulseUnits = QUARTER_UNITS,
    countIn = false,
    closingBeat = false,
  }: ItemsClipOptions = {},
): Clip {
  const beatMs = beatIntervalMs(bpm);
  const unitMs = beatMs / pulseUnits;
  const leadMs = pulse && countIn ? countInMs(beatsPerBar ?? 0, bpm) : 0;
  const notes = sounds(items).map((sound) => ({
    midi: FIGURE_DEMO_MIDI,
    atMs: leadMs + sound.start * unitMs,
    durationMs: sound.units * unitMs,
  }));
  const lengthMs = leadMs + Math.max(totalUnits(items), lengthUnits) * unitMs;
  if (!pulse) return { kind: 'rhythm', notes, lengthMs };

  const onsets = pulseOnsetsWithin(lengthMs, bpm);
  const closingMs = onsets.length * beatMs;
  return {
    kind: 'rhythm',
    notes,
    pulseOnsetsMs: closingBeat ? [...onsets, closingMs] : onsets,
    lengthMs: closingBeat ? closingMs + PULSE_TAIL_MS : lengthMs,
    ...(beatsPerBar !== undefined && { beatsPerBar }),
  };
}

/** Lo que dura el compás previo: un compás de `beatsPerBar` pulsos solos. */
export function countInMs(beatsPerBar: number, bpm: number = FIGURE_DEMO_BPM): number {
  return beatsPerBar * beatIntervalMs(bpm);
}

/**
 * Cómo suena el pulso en TODO ejercicio con figuras: por compases (4/4), con
 * el primero acentuado, y con un pulso solo al final que cierra.
 */
export const EXERCISE_PULSE = {
  pulse: true,
  beatsPerBar: FOUR_FOUR.beats,
  closingBeat: true,
} as const satisfies ItemsClipOptions;

/**
 * Figuras de un ejercicio, sobre su pulso. Con `countIn` (los de oído: "Escucha
 * y elige", los dictados, la referencia) suena antes un compás completo solo;
 * sin él (una figura que se toca para oírla) la nota sale al instante.
 */
export function exerciseClip(
  figures: readonly FigureId[],
  { countIn = false }: { countIn?: boolean } = {},
): Clip {
  return itemsClip(
    figures.map((figure) => noteItem(figure)),
    { ...EXERCISE_PULSE, countIn },
  );
}

/**
 * Golpes de un pulso que empieza con la primera nota y dura `totalMs`: uno
 * por pulso, mientras quede algo sonando. Una corchea sola lleva uno.
 */
export function pulseOnsetsWithin(totalMs: number, bpm: number): number[] {
  const interval = beatIntervalMs(bpm);
  const onsets: number[] = [];
  // Medio milisegundo de margen: 4 pulsos de una redonda no deben dar un quinto.
  for (let at = 0; at < totalMs - 0.5; at += interval) onsets.push(at);
  return onsets;
}

/**
 * Las notas que la figura `figure` toca en el pulso número `beat` (desde 0)
 * de un pulso continuo, contando la negra como un pulso, en ms desde ese
 * pulso:
 * - Más corta que la negra: llena el pulso (2 corcheas, 4 semicorcheas).
 * - Más larga: empieza solo en los pulsos donde cabe entera (la blanca en
 *   los pares, la redonda cada cuatro, con el pulso fuerte) y dura varios.
 */
export function figureNotesInBeat(figure: FigureId, beat: number, bpm: number): ClipNote[] {
  const beats = figureBeats(figureById(figure));
  const interval = beatIntervalMs(bpm);
  const durationMs = beats * interval;
  if (beats >= 1) {
    return beat % beats === 0 ? [{ midi: FIGURE_DEMO_MIDI, atMs: 0, durationMs }] : [];
  }
  return Array.from({ length: Math.round(1 / beats) }, (_, index) => ({
    midi: FIGURE_DEMO_MIDI,
    atMs: index * durationMs,
    durationMs,
  }));
}

/**
 * Lo que admite la barra de "¡Experimenta un poco!": una redonda. Con más, la
 * semicorchea tendría tan poco ancho en un teléfono que no se podría dibujar.
 */
export const PLAYGROUND_BAR_UNITS = figureById('whole').units;
