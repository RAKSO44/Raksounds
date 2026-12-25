import { AudioContext } from 'react-native-audio-api';

import { createMetronomePlayer } from '../MetronomePlayer';

interface FakeSource {
  startedAt?: number;
  stopped: boolean;
  start(when: number): void;
  stop(): void;
  connect(): void;
  disconnect(): void;
}

const mockSources: FakeSource[] = [];
/** Reloj de audio simulado (segundos): avanza con los timers falsos de Jest. */
let mockStartMs = 0;
const mockNow = () => 10 + (Date.now() - mockStartMs) / 1000;
let mockCopied: Float32Array | undefined;

jest.mock('react-native-audio-api', () => ({
  AudioContext: class {
    get currentTime() {
      return mockNow();
    }
    sampleRate = 48000;
    destination = {};
    createGain = () => ({ gain: { value: 1 }, connect: jest.fn() });
    createBuffer = () => ({
      copyToChannel: (data: Float32Array) => {
        mockCopied = data;
      },
    });
    createBufferSource = () => {
      const source: FakeSource = {
        stopped: false,
        start(when: number) {
          this.startedAt = when;
        },
        stop() {
          this.stopped = true;
        },
        connect: jest.fn(),
        disconnect: jest.fn(),
      };
      mockSources.push(source);
      return source;
    };
  },
}));

const newContext = () => new AudioContext();

beforeEach(() => {
  mockStartMs = Date.now();
  mockSources.length = 0;
  mockCopied = undefined;
});

describe('createMetronomePlayer', () => {
  it('antes de cargar no suena y devuelve null', () => {
    expect(createMetronomePlayer(newContext).play([0, 500])).toBeNull();
    expect(mockSources).toHaveLength(0);
  });

  it('sintetiza un golpe corto que no satura', async () => {
    await createMetronomePlayer(newContext).load();
    expect(mockCopied).toBeDefined();
    const peak = Math.max(...Array.from(mockCopied!, Math.abs));
    expect(peak).toBeGreaterThan(0.1);
    expect(peak).toBeLessThan(1);
  });

  it('programa cada golpe en el reloj de audio, separados exactamente', async () => {
    const player = createMetronomePlayer(newContext);
    await player.load();
    const start = player.play([0, 500, 1000]);

    expect(start).not.toBeNull();
    const times = mockSources.map((source) => source.startedAt!);
    // El instante 0 en el reloj de audio es el del primer golpe: lo que se
    // programe encima (las notas de una figura) cae exactamente con él.
    expect(start!.atMs / 1000).toBeCloseTo(times[0], 6);
    expect(times[1] - times[0]).toBeCloseTo(0.5, 6);
    expect(times[2] - times[0]).toBeCloseTo(1, 6);
    // El primero sale con margen, nunca en el pasado.
    expect(times[0]).toBeGreaterThan(10);
  });

  it('con strengths, cada golpe suena con su fuerza: fuerte, semifuerte y débil se distinguen', async () => {
    const player = createMetronomePlayer(newContext);
    await player.load();
    const buffersOf = () =>
      mockSources.map((source) => (source as unknown as { buffer: unknown }).buffer);

    player.play([0, 500, 1000, 1500]);
    const plain = buffersOf();
    expect(new Set(plain).size).toBe(1);

    mockSources.length = 0;
    player.play([0, 500, 1000, 1500, 2000, 2500], {
      strengths: ['strong', 'weak', 'weak', 'semiStrong', 'weak', 'weak'],
    });
    const [strong, weak, weak2, semi, ...rest] = buffersOf();
    expect(new Set([weak, weak2, ...rest]).size).toBe(1);
    expect(new Set([strong, semi, weak, plain[0]]).size).toBe(4);
  });

  it('volver a programar corta lo pendiente', async () => {
    const player = createMetronomePlayer(newContext);
    await player.load();
    player.play([0, 500]);
    const first = [...mockSources];
    player.play([0]);
    expect(first.every((source) => source.stopped)).toBe(true);
  });

  describe('pulso continuo', () => {
    beforeEach(() => {
      jest.useFakeTimers();
      mockStartMs = Date.now();
    });
    afterEach(() => {
      jest.useRealTimers();
    });

    const startLoop = async (bpm: number) => {
      const player = createMetronomePlayer(newContext);
      await player.load();
      mockStartMs = Date.now();
      const beats: { index: number; accent: boolean }[] = [];
      const scheduled: { index: number; atMs: number }[] = [];
      const loop = player.loop({
        bpm,
        isAccent: (index) => index % 4 === 0,
        onSchedule: (beat) => scheduled.push(beat),
        onBeat: (beat) => beats.push(beat),
      });
      return { player, loop, beats, scheduled };
    };

    it('avisa de cada golpe al programarlo, con su instante exacto en el reloj de audio', async () => {
      const { scheduled } = await startLoop(120);
      jest.advanceTimersByTime(2600);

      const times = mockSources.map((source) => source.startedAt!);
      expect(scheduled.map((beat) => beat.index)).toEqual(times.map((_, index) => index));
      scheduled.forEach((beat, index) => expect(beat.atMs / 1000).toBeCloseTo(times[index], 6));
    });

    it('sigue programando golpes regulares y avisa de cada uno, con sus acentos', async () => {
      const { loop, beats } = await startLoop(120);
      expect(loop).not.toBeNull();
      jest.advanceTimersByTime(2600);

      const times = mockSources.map((source) => source.startedAt!);
      expect(times.length).toBeGreaterThanOrEqual(5);
      times.slice(1).forEach((time, index) => expect(time - times[index]).toBeCloseTo(0.5, 6));
      expect(beats.length).toBeGreaterThanOrEqual(5);
      // Avisa CUANDO suena: después de programarlo, no antes.
      expect(beats.length).toBeLessThan(times.length);
      expect(beats.slice(0, 5).map((beat) => beat.accent)).toEqual([
        true,
        false,
        false,
        false,
        true,
      ]);
    });

    it('cambiar el tempo en vivo cambia la distancia entre los golpes siguientes', async () => {
      const { loop } = await startLoop(60);
      jest.advanceTimersByTime(1500);
      loop!.setBpm(120);
      jest.advanceTimersByTime(3000);

      const times = mockSources.map((source) => source.startedAt!);
      const gaps = times.slice(1).map((time, index) => time - times[index]);
      expect(gaps[0]).toBeCloseTo(1, 6);
      expect(gaps[gaps.length - 1]).toBeCloseTo(0.5, 6);
    });

    it('detenerlo corta lo programado y no avisa más golpes', async () => {
      const { loop, beats } = await startLoop(120);
      jest.advanceTimersByTime(600);
      loop!.stop();
      const heard = beats.length;
      jest.advanceTimersByTime(3000);

      expect(beats).toHaveLength(heard);
      expect(mockSources.every((source) => source.stopped || source.startedAt! <= mockNow())).toBe(
        true,
      );
    });
  });
});
