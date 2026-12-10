import { useCallback } from 'react';

import { beatUnitsOf, Meter, RhythmItem } from '@/domain/rhythm';

import { Playhead, useBarPlayback } from './useBarPlayback';

export interface RhythmDemos {
  ready: boolean;
  /** ¿Suena la línea `tag`? */
  isPlaying: (tag: string) => boolean;
  /** La línea roja de la línea `tag`, o `null` si no es la que suena. */
  playheadOf: (tag: string) => Playhead | null;
  /**
   * Reproducir/pausar la línea `tag`: si ya suena, se corta; si no, suena
   * entera (`lengthUnits`), cortando la que sonara. Con `meter`, el pulso
   * es el del compás (la corchea en 6/8) y el primero de cada compás suena
   * acentuado.
   */
  toggle: (tag: string, items: readonly RhythmItem[], lengthUnits: number, meter?: Meter) => void;
  /** Igual que `toggle`, pero suenan solo los pulsos de `bars` compases, con la negra a `bpm`. */
  togglePulses: (tag: string, meter: Meter, bars: number, bpm: number) => void;
  stop: () => void;
}

/**
 * Las líneas rítmicas de una hoja de teoría, cada una con su botón de
 * reproducir. Suena una a la vez (el pulso es uno solo) y solo la que suena
 * muestra su línea roja.
 */
export function useRhythmDemos(): RhythmDemos {
  const { ready, playhead, play, playPulses, stop } = useBarPlayback();

  const isPlaying = useCallback((tag: string) => playhead?.tag === tag, [playhead]);
  const playheadOf = useCallback(
    (tag: string) => (playhead?.tag === tag ? playhead : null),
    [playhead],
  );
  const toggle = useCallback(
    (tag: string, items: readonly RhythmItem[], lengthUnits: number, meter?: Meter) => {
      if (playhead?.tag === tag) stop();
      else
        play(items, {
          lengthUnits,
          tag,
          ...(meter !== undefined && { beatsPerBar: meter.beats, pulseUnits: beatUnitsOf(meter) }),
        });
    },
    [play, playhead, stop],
  );

  const togglePulses = useCallback(
    (tag: string, meter: Meter, bars: number, bpm: number) => {
      if (playhead?.tag === tag) stop();
      else playPulses(meter, bars, bpm, tag);
    },
    [playPulses, playhead, stop],
  );

  return { ready, isPlaying, playheadOf, toggle, togglePulses, stop };
}
