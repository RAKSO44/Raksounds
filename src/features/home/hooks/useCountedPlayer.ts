import { useMemo } from 'react';

import { ClipPlayer } from './useClipPlayer';

/**
 * El mismo reproductor, avisando de cada cosa que suena para contar lo que se
 * vuelve a escuchar. Los pulsos sin fin (metrónomos, TAP) no pasan por aquí: se
 * dejan sonando, así que no hay repeticiones que contar.
 */
export function useCountedPlayer(
  { ready, play, playNote, stop }: ClipPlayer,
  registerListen: (key: string) => void,
): ClipPlayer {
  return useMemo(
    () => ({
      ready,
      stop,
      play: (clip, handlers) => {
        if (ready) registerListen(JSON.stringify(clip));
        return play(clip, handlers);
      },
      playNote: (midi) => {
        if (ready) registerListen(`note-${midi}`);
        playNote(midi);
      },
    }),
    [ready, play, playNote, stop, registerListen],
  );
}
