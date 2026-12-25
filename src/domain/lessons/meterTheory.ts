import { barUnitsOf, beatUnitsOf, FigureId, Meter, noteItem, QUARTER_UNITS } from '../rhythm';
import { Clip } from './clip';
import { FIGURE_DEMO_BPM, itemsClip } from './figureTheory';
import { beatIntervalMs } from './tempo';

/** Tempo inicial del selector del indicador de compás (la negra). */
export const METER_DEMO_BPM = 80;

/**
 * Datos del Módulo 4 (compases y métrica).
 *
 * Los pulsos de `bars` compases de `meter`, sin notas: un golpe por pulso y
 * el primero de cada compás acentuado. El tempo es SIEMPRE el de la negra
 * (`bpm` negras por minuto), así el denominador se oye: en 4/8 cada pulso es
 * una corchea y van el doble de rápido que en 4/4; en 4/2, la mitad.
 */
export function meterPulseClip(meter: Meter, bars: number, bpm: number): Clip {
  const unitMs = beatIntervalMs(bpm) / QUARTER_UNITS;
  const beatMs = beatUnitsOf(meter) * unitMs;
  return {
    kind: 'rhythm',
    notes: [],
    pulseOnsetsMs: Array.from({ length: bars * meter.beats }, (_, beat) => beat * beatMs),
    beatsPerBar: meter.beats,
    lengthMs: bars * barUnitsOf(meter) * unitMs,
  };
}

/**
 * Cómo suena el pulso en un ejercicio con figuras dentro de `meter`: por
 * compases. La negra va siempre al mismo tempo, así que en 6/8 el pulso (la corchea) va el doble de rápido y una
 * figura dura lo mismo en cualquier compás.
 */
export function meterPulse(meter: Meter) {
  const pulseUnits = beatUnitsOf(meter);
  return {
    pulse: true,
    beatsPerBar: meter.beats,
    pulseUnits,
    bpm: (FIGURE_DEMO_BPM * QUARTER_UNITS) / pulseUnits,
  } as const;
}

/** Figuras dentro de `meter`, sobre su pulso (ver `exerciseClip`, que es siempre 4/4). */
export function meterClip(
  meter: Meter,
  figures: readonly FigureId[],
  { countIn = false }: { countIn?: boolean } = {},
): Clip {
  return itemsClip(
    figures.map((figure) => noteItem(figure)),
    { ...meterPulse(meter), countIn },
  );
}

/**
 * Solo los pulsos de `bars` compases, con el PULSO (no la negra) a `bpm`: con
 * la misma velocidad en todos, un compás solo se reconoce por sus acentos.
 */
export function evenPulseClip(meter: Meter, bars: number, bpm: number): Clip {
  return meterPulseClip(meter, bars, (bpm * beatUnitsOf(meter)) / QUARTER_UNITS);
}
