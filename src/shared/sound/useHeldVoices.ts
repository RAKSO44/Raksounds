import { useCallback, useEffect, useMemo, useRef } from 'react';

import { IAudioPlayer, VoiceHandle } from '@/domain/audio';

export interface HeldVoices {
  /**
   * El dedo toca una tecla: suenan sus notas (varias, si es un acorde). `key`
   * identifica a la tecla y no a la altura: dos teclas con la misma nota se
   * sueltan por separado.
   */
  press: (key: string, midis: readonly number[]) => void;
  /** El dedo suelta la tecla (o el gesto se cancela). */
  release: (key: string) => void;
  /** Suelta todo lo que esté sonando. */
  silence: () => void;
}

/**
 * Las voces que mantiene cada tecla pulsada. Es un ref y no estado porque sonar
 * una nota no repinta nada, y varias teclas pueden estar pulsadas a la vez:
 * cada una recuerda SUS voces. Al desmontar no queda ninguna colgada.
 */
export function useHeldVoices(player: IAudioPlayer): HeldVoices {
  const voices = useRef(new Map<string, readonly VoiceHandle[]>());

  const release = useCallback(
    (key: string) => {
      const held = voices.current.get(key);
      if (held === undefined) return;
      voices.current.delete(key);
      held.forEach((voice) => player.noteOff(voice));
    },
    [player],
  );

  const press = useCallback(
    (key: string, midis: readonly number[]) => {
      // Defensa por si un press-out se perdiera: sin esto las voces anteriores
      // quedarían sonando hasta agotar la muestra.
      release(key);
      voices.current.set(
        key,
        midis.map((midi) => player.noteOn(midi)),
      );
    },
    [player, release],
  );

  const silence = useCallback(() => {
    voices.current.clear();
    player.stopAll();
  }, [player]);

  useEffect(() => silence, [silence]);

  return useMemo(() => ({ press, release, silence }), [press, release, silence]);
}
