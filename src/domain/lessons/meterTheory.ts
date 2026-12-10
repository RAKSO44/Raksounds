import { barUnitsOf, beatUnitsOf, Meter, QUARTER_UNITS } from '../rhythm';
import { Clip } from './clip';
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
