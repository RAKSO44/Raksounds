import { Recording } from '../audio';
import { PitchFrame } from './singingTake';

/**
 * De los bloques del micrófono a una grabación que se puede volver a oír.
 * Funciones puras: aquí se decide qué trozo se conserva y a qué volumen suena.
 */

/** Aire que se conserva antes de la primera voz y después de la última. */
const PADDING_MS = 150;

/**
 * La toma sin el silencio de los extremos (lo que se tarda en empezar a cantar
 * y el que la cierra), o `null` si no hubo voz. `blocks[i]` es el audio de
 * `frames[i]`.
 */
export function buildRecording(
  blocks: readonly Float32Array[],
  frames: readonly PitchFrame[],
  sampleRate: number,
): Recording | null {
  const voiced = frames.filter((frame) => frame.midi !== null);
  if (voiced.length === 0) return null;

  const from = voiced[0].timeMs - voiced[0].durationMs - PADDING_MS;
  const to = voiced[voiced.length - 1].timeMs + PADDING_MS;
  const kept = blocks.filter(
    (_block, index) =>
      frames[index].timeMs > from && frames[index].timeMs - frames[index].durationMs < to,
  );

  const samples = new Float32Array(kept.reduce((total, block) => total + block.length, 0));
  let offset = 0;
  for (const block of kept) {
    samples.set(block, offset);
    offset += block.length;
  }
  return { samples, sampleRate };
}

/**
 * Nivel (RMS) al que se lleva la voz: el del primer segundo de una nota del
 * piano tal como sale por el altavoz (-23 dB de media entre DO4 y SI♭4).
 */
const PLAYBACK_RMS = 0.07;
/** Pico máximo: el de una nota fuerte del piano. Una consonante no lo pasa. */
const PLAYBACK_PEAK = 0.4;
/** Tope de la subida: en una toma casi inaudible solo se amplificaría el ruido. */
const MAX_PLAYBACK_GAIN = 12;
/** Tramos en que se mide, y cuánto puede bajar uno del más fuerte y contar aún como voz. */
const LEVEL_WINDOW_S = 0.05;
const VOICE_FLOOR = 0.25;

/**
 * Ganancia con la que suena una grabación, para que quede al nivel del piano.
 *
 * Se iguala por NIVEL medio y no por pico: una nota de piano pica y se apaga,
 * una voz se sostiene, así que con el mismo pico la voz sonaba mucho más
 * fuerte. Los silencios no cuentan: con ellos en la media, una toma con pausas
 * saldría más alta que una seguida.
 */
export function playbackGain(samples: ArrayLike<number>, sampleRate: number): number {
  const size = Math.max(1, Math.round(sampleRate * LEVEL_WINDOW_S));
  const powers: number[] = [];
  let peak = 0;
  for (let start = 0; start < samples.length; start += size) {
    const end = Math.min(start + size, samples.length);
    let sum = 0;
    for (let i = start; i < end; i += 1) {
      sum += samples[i] * samples[i];
      peak = Math.max(peak, Math.abs(samples[i]));
    }
    powers.push(sum / (end - start));
  }
  if (peak === 0) return 1;

  const loudest = powers.reduce((max, power) => Math.max(max, power), 0);
  const voiced = powers.filter((power) => power >= loudest * VOICE_FLOOR ** 2);
  const level = Math.sqrt(voiced.reduce((sum, power) => sum + power, 0) / voiced.length);
  return Math.min(MAX_PLAYBACK_GAIN, PLAYBACK_RMS / level, PLAYBACK_PEAK / peak);
}

/**
 * Pasa unas muestras a otra frecuencia por interpolación lineal. El micrófono y
 * la salida pueden ir a frecuencias distintas (44,1 y 48 kHz), y sin esto la
 * voz sonaría desafinada, que es justo lo que se quiere comparar.
 */
export function resample(samples: Float32Array, fromRate: number, toRate: number): Float32Array {
  if (fromRate === toRate) return samples.slice();
  const result = new Float32Array(Math.floor((samples.length * toRate) / fromRate));
  for (let i = 0; i < result.length; i += 1) {
    const position = (i * fromRate) / toRate;
    const index = Math.floor(position);
    const next = samples[Math.min(index + 1, samples.length - 1)];
    result[i] = samples[index] + (next - samples[index]) * (position - index);
  }
  return result;
}
