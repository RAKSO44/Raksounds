import { buildRecording, playbackGain, resample } from '../recording';
import { PitchFrame } from '../singingTake';

const RATE = 1000;
const BLOCK = 100;

/** Un bloque de 100 ms por altura; sus muestras valen el índice del bloque. */
function take(midis: readonly (number | null)[]) {
  const frames: PitchFrame[] = midis.map((midi, i) => ({
    timeMs: (i + 1) * BLOCK,
    durationMs: BLOCK,
    midi,
  }));
  return { frames, blocks: midis.map((_, i) => new Float32Array(BLOCK).fill(i)) };
}

describe('buildRecording', () => {
  it('quita el silencio de los extremos y deja un poco de aire', () => {
    const { frames, blocks } = take([null, null, null, null, 60, null, 60, null, null, null, null]);
    const recording = buildRecording(blocks, frames, RATE);
    // Voz en los bloques 4–6, con 150 ms de aire a cada lado: del 2 al 8, seguidos.
    expect([...new Set(recording!.samples)]).toEqual([2, 3, 4, 5, 6, 7, 8]);
    expect(recording!.sampleRate).toBe(RATE);
  });

  it('null si no hubo voz', () => {
    const { frames, blocks } = take([null, null]);
    expect(buildRecording(blocks, frames, RATE)).toBeNull();
  });
});

describe('playbackGain', () => {
  const HZ = 8000;
  /** Un tono sostenido de esa amplitud. */
  const voice = (amplitude: number, seconds = 1) =>
    Array.from(
      { length: HZ * seconds },
      (_, i) => amplitude * Math.sin((2 * Math.PI * 200 * i) / HZ),
    );
  const rms = (amplitude: number) => amplitude / Math.SQRT2;

  it('lleva la voz al nivel del piano, cante fuerte o suave', () => {
    expect(playbackGain(voice(0.05), HZ) * rms(0.05)).toBeCloseTo(0.07);
    expect(playbackGain(voice(0.9), HZ) * rms(0.9)).toBeCloseTo(0.07);
  });

  it('las pausas no la suben', () => {
    const paused = [...voice(0.2), ...new Array<number>(HZ * 3).fill(0), ...voice(0.2)];
    expect(playbackGain(paused, HZ)).toBeCloseTo(playbackGain(voice(0.2), HZ), 1);
  });

  it('un golpe aislado no pasa del pico de una nota', () => {
    const spiky = voice(0.05);
    spiky[100] = 1;
    expect(playbackGain(spiky, HZ)).toBeLessThanOrEqual(0.4);
  });

  it('no dispara el ruido de una toma casi muda', () => {
    expect(playbackGain(voice(0.0001), HZ)).toBe(12);
    expect(playbackGain([0, 0], HZ)).toBe(1);
  });
});

describe('resample', () => {
  it('conserva la duración y la altura', () => {
    const source = Float32Array.from({ length: 44100 }, (_, i) =>
      Math.sin((2 * Math.PI * 440 * i) / 44100),
    );
    const result = resample(source, 44100, 48000);
    expect(result).toHaveLength(48000);
    const crossings = result.filter((value, i) => i > 0 && result[i - 1] < 0 && value >= 0).length;
    expect(Math.abs(crossings - 440)).toBeLessThanOrEqual(1);
  });

  it('a la misma frecuencia devuelve una copia', () => {
    const source = Float32Array.from([0.1, 0.2]);
    const result = resample(source, 44100, 44100);
    expect(result).toEqual(source);
    expect(result).not.toBe(source);
  });
});
