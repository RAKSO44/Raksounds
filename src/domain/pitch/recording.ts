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

/** Pico al que se lleva la voz: el de una nota suelta del piano, lejos de saturar. */
const PLAYBACK_PEAK = 0.5;
/** Tope de la subida: en una toma casi inaudible solo se amplificaría el ruido. */
const MAX_PLAYBACK_GAIN = 12;

/**
 * Ganancia con la que suena una grabación. El micrófono entrega la voz mucho
 * más baja que el piano; se iguala por el PICO, así que nunca puede saturar.
 */
export function playbackGain(samples: ArrayLike<number>): number {
  let peak = 0;
  for (let i = 0; i < samples.length; i += 1) peak = Math.max(peak, Math.abs(samples[i]));
  return peak === 0 ? 1 : Math.min(MAX_PLAYBACK_GAIN, PLAYBACK_PEAK / peak);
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
