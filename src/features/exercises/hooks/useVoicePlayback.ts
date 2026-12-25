import { useCallback, useEffect, useState } from 'react';

import { Recording } from '@/domain/audio';
// Punto de composición con la implementación real.
import { voicePlayback } from '@/infrastructure/audio/voicePlayback';

export interface VoicePlayback {
  playing: boolean;
  /** Hace sonar la toma desde el principio o, si ya suena, la corta. */
  toggle: (recording: Recording) => void;
  stop: () => void;
}

/** Volver a oír lo que se acaba de cantar. */
export function useVoicePlayback(): VoicePlayback {
  const [playing, setPlaying] = useState(false);

  const stop = useCallback(() => {
    voicePlayback.stop();
    setPlaying(false);
  }, []);

  const toggle = useCallback(
    (recording: Recording) => {
      if (playing) {
        stop();
        return;
      }
      setPlaying(voicePlayback.play(recording, () => setPlaying(false)));
    },
    [playing, stop],
  );

  // Salir del ejercicio no debe dejar la voz sonando.
  useEffect(() => () => voicePlayback.stop(), []);

  return { playing, toggle, stop };
}
