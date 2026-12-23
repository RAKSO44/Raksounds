import { useCallback, useRef, useState } from 'react';

import { Clip, clipDurationMs, countInMs, itemsClip, meterPulseClip } from '@/domain/lessons';
import { Meter, RhythmItem } from '@/domain/rhythm';

import { ClipPlayer, useClipPlayer } from './useClipPlayer';

/** Una pasada de la línea roja: arranca dentro de `delayMs` y cruza en `durationMs`. */
export interface Playhead {
  /** Cambia con cada reproducción, para reiniciar la línea. */
  take: number;
  delayMs: number;
  durationMs: number;
  /** Qué línea suena, cuando la hoja tiene varias (solo esa muestra la línea roja). */
  tag: string | null;
}

export interface PlayOptions {
  /**
   * Lo que dura la línea entera, en semicorcheas, si es más que lo escrito:
   * lo que sobra suena como silencio y la línea roja la recorre hasta el final.
   */
  lengthUnits?: number;
  /** Qué línea es (ver `Playhead.tag`). */
  tag?: string;
  /** Golpes por compás: el primero de cada uno, acentuado (se oyen los compases). */
  beatsPerBar?: number;
  /** Lo que vale un golpe del pulso, en semicorcheas (ver `itemsClip`). */
  pulseUnits?: number;
  /** Antes suena un compás solo; la línea roja espera al principio (ver `itemsClip`). */
  countIn?: boolean;
  /** Al final suena un pulso solo, con la línea roja ya al final. */
  closingBeat?: boolean;
}

export interface BarPlayback {
  ready: boolean;
  /** La pasada en curso de la línea roja; `null` si no suena. */
  playhead: Playhead | null;
  /** Hace sonar lo escrito sobre el pulso, de principio a fin. */
  play: (items: readonly RhythmItem[], options?: PlayOptions) => void;
  /** Hace sonar solo los pulsos de `bars` compases, con la negra a `bpm` (ver `meterPulseClip`). */
  playPulses: (meter: Meter, bars: number, bpm: number, tag?: string) => void;
  /** La corta y la deja en cero. Si no está sonando, no hace nada. */
  stop: () => void;
}

/**
 * Reproducir una línea rítmica: lo escrito (con silencios, puntillos y
 * ligaduras) con el pulso de fondo (una negra = un pulso) y, a la vez, una
 * línea roja que la recorre. Al terminar, simplemente deja de sonar. Suena
 * una a la vez: reproducir otra corta la anterior.
 *
 * Con `shared` suena por ese reproductor en vez de uno propio: lo demás que
 * suene por él (una figura tocada, un dictado) y la barra se cortan entre sí.
 */
export function useBarPlayback(shared?: ClipPlayer): BarPlayback {
  const own = useClipPlayer();
  const { ready, play: playClip, stop: stopClip } = shared ?? own;
  const [playhead, setPlayhead] = useState<Playhead | null>(null);
  const take = useRef(0);
  const active = useRef(false);

  const stop = useCallback(() => {
    if (!active.current) return;
    active.current = false;
    stopClip();
    setPlayhead(null);
  }, [stopClip]);

  const start = useCallback(
    (clip: Clip, tag: string | null, leadMs = 0, durationMs = clipDurationMs(clip)) => {
      const startMs = playClip(clip, {
        onEnd: () => {
          active.current = false;
          setPlayhead(null);
        },
      });
      if (startMs === null) return;
      active.current = true;
      take.current += 1;
      setPlayhead({
        take: take.current,
        delayMs: Math.max(0, startMs - performance.now()) + leadMs,
        durationMs,
        tag,
      });
    },
    [playClip],
  );

  const play = useCallback(
    (
      items: readonly RhythmItem[],
      {
        lengthUnits,
        tag,
        beatsPerBar,
        pulseUnits,
        countIn = false,
        closingBeat = false,
      }: PlayOptions = {},
    ) => {
      const written = { pulse: true, lengthUnits, beatsPerBar, pulseUnits };
      start(
        itemsClip(items, { ...written, countIn, closingBeat }),
        tag ?? null,
        countIn ? countInMs(beatsPerBar ?? 0) : 0,
        // La línea roja recorre lo escrito, sin el compás previo ni el cierre.
        clipDurationMs(itemsClip(items, written)),
      );
    },
    [start],
  );

  const playPulses = useCallback(
    (meter: Meter, bars: number, bpm: number, tag?: string) =>
      start(meterPulseClip(meter, bars, bpm), tag ?? null),
    [start],
  );

  return { ready, playhead, play, playPulses, stop };
}
