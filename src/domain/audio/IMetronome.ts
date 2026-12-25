import type { BeatStrength } from '../rhythm';
import { AudioTimeMs } from './IAudioClock';

/**
 * Contrato del metrónomo de las lecciones de ritmo. A diferencia del piano (un
 * gesto = una nota), aquí la temporización lo es todo: los golpes se programan
 * por adelantado en el reloj de audio, con precisión de muestra, porque un
 * `setTimeout` por golpe tiembla decenas de ms y eso se oye en un pulso.
 */
/** Un golpe de un pulso continuo. */
export interface PulseBeat {
  /** Número de golpe desde que arrancó el pulso, desde 0. */
  readonly index: number;
  /** Golpe fuerte: suena más marcado. */
  readonly accent: boolean;
  /** Cuándo suena, en el reloj de audio que comparte con el piano. */
  readonly atMs: AudioTimeMs;
}

export interface PulseLoopOptions {
  bpm: number;
  /** Decide qué golpes son fuertes (la regla vive en `domain/lessons`). */
  isAccent: (index: number) => boolean;
  /** La fuerza de cada golpe, si el pulso va por compases. Manda sobre `isAccent`. */
  strengthOf?: (index: number) => BeatStrength;
  /**
   * El golpe acaba de PROGRAMARSE (suena en `beat.atMs`, unas décimas de
   * segundo después). Es el momento de programar lo que deba sonar con él:
   * en el mismo reloj, cae exactamente encima.
   */
  onSchedule?: (beat: PulseBeat) => void;
  /** El golpe SUENA ahora (para la UI). */
  onBeat: (beat: PulseBeat) => void;
}

/** Cuándo suena el instante 0 de lo programado. */
export interface PulseStart {
  /** En el reloj de `performance.now()`: la referencia de los toques y de la UI. */
  readonly startMs: number;
  /** En el reloj de audio: la referencia de lo que deba sonar encima. */
  readonly atMs: AudioTimeMs;
}

/** Un pulso que suena sin fin hasta detenerlo. */
export interface PulseLoop {
  /**
   * Cuándo suena el golpe 0, en el reloj de `performance.now()`. Mientras no
   * cambie el tempo, el golpe `n` suena en `startMs + n × intervalo`: es la
   * referencia con la que se califican los toques.
   */
  readonly startMs: number;
  /** Cambia la velocidad en vivo: el siguiente golpe ya llega al tempo nuevo. */
  setBpm(bpm: number): void;
  stop(): void;
}

export interface IMetronome {
  /** Prepara el sonido del golpe. Memoizado. */
  load(): Promise<void>;

  /**
   * Programa un golpe en cada instante de `onsetsMs` (ms desde el inicio) y
   * cancela lo que hubiera programado antes.
   *
   * Con `strengths` (uno por golpe, ver `pulseStrengths` en `domain/rhythm`),
   * cada golpe suena según su fuerza: el fuerte más agudo y a pleno, el
   * semifuerte en medio y el débil más suave. Sin él, todos con el mismo golpe.
   *
   * Devuelve cuándo sonará el instante 0 en los dos relojes, o `null` si el
   * motor no está listo (no suena nada).
   */
  play(
    onsetsMs: readonly number[],
    options?: { strengths?: readonly BeatStrength[] },
  ): PulseStart | null;

  /**
   * Arranca un pulso continuo (el corazón de la teoría, los metrónomos de la
   * práctica). Como `play`, cancela
   * lo que sonara antes; `play` y `stop` también lo detienen. `null` si el
   * motor no está listo.
   */
  loop(options: PulseLoopOptions): PulseLoop | null;

  /** Corta los golpes pendientes (y el pulso continuo). Idempotente. */
  stop(): void;
}
