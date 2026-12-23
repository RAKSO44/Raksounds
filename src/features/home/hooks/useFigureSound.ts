import { useCallback, useState } from 'react';

import { itemsClip, ItemsClipOptions } from '@/domain/lessons';
import { FigureId, noteItem, RhythmItem } from '@/domain/rhythm';

import { ClipPlayer, useClipPlayer } from './useClipPlayer';

export interface FigureSound {
  /** La figura que está sonando ahora (se pinta mientras dure su nota). */
  sounding: FigureId | null;
  /**
   * Sube con cada reproducción: volver a tocar la figura que ya suena la
   * reinicia, y quien la sigue (el cursor de su línea) debe empezar de nuevo.
   */
  take: number;
  play: (figure: FigureId) => void;
  /**
   * Hace sonar algo escrito: con puntillo dura la mitad más, y un silencio
   * no suena (con pulso, se oye su tiempo en el pulso).
   */
  playItem: (item: RhythmItem) => void;
}

/** Solo la nota, sin pulso. */
const BARE: ItemsClipOptions = {};

/**
 * Hace sonar figuras: una nota de piano que dura lo que la figura. Suena una
 * a la vez (otra figura corta la anterior), y `sounding` dice cuál, para que
 * la figura se encienda exactamente lo que dura su sonido. `sound` dice si
 * suena sobre el pulso y cuál (debe ser un objeto estable).
 * Con `shared` suena por ese reproductor en vez de uno propio.
 */
export function useFigureSound(sound: ItemsClipOptions = BARE, shared?: ClipPlayer): FigureSound {
  const own = useClipPlayer();
  const [sounding, setSounding] = useState<FigureId | null>(null);
  const [take, setTake] = useState(0);
  const { play: playClip } = shared ?? own;

  const playItem = useCallback(
    (item: RhythmItem) => {
      const start = playClip(itemsClip([item], sound), {
        onEnd: () => setSounding(null),
      });
      setSounding(start === null ? null : item.figure);
      setTake((current) => current + 1);
    },
    [playClip, sound],
  );

  const play = useCallback((figure: FigureId) => playItem(noteItem(figure)), [playItem]);

  return { sounding, take, play, playItem };
}
