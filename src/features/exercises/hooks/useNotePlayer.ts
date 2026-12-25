import { useCallback } from 'react';

// Punto de composición con la implementación real de audio: el motor es el
// mismo singleton que usa la Librería, así que las muestras ya suelen estar
// cargadas al entrar a un ejercicio.
import { pianoPlayer } from '@/infrastructure/audio/pianoPlayer';
import { useHeldVoices, useLoaded } from '@/shared/sound';

export interface NotePlayer {
  /** false hasta que las muestras terminan de precargar. */
  ready: boolean;
  /**
   * El dedo toca una tecla: la nota empieza a sonar. `key` identifica a la
   * tecla (no a la altura), de modo que dos teclas distintas con la misma nota
   * se sueltan por separado y volver a pulsar la misma tecla siempre suena.
   */
  press: (key: string, midi: number) => void;
  /**
   * Como `press`, pero la tecla hace sonar VARIAS notas a la vez (un acorde).
   * Se sueltan juntas con `release(key)`.
   */
  pressChord: (key: string, midis: readonly number[]) => void;
  /** El dedo suelta la tecla (o el gesto se cancela). */
  release: (key: string) => void;
  /**
   * Suelta todo lo que esté sonando. Se usa antes de abrir el micrófono: el
   * piano no debe colarse en la toma como si fuera la voz.
   */
  silence: () => void;
}

/**
 * Reproductor de notas sueltas para los ejercicios. Es el equivalente de
 * `useScalePlayer` en la Librería, pero sin escala: aquí las alturas las decide
 * el ejercicio, no una fórmula.
 */
export function useNotePlayer(): NotePlayer {
  const ready = useLoaded(pianoPlayer);
  const { press: hold, release, silence } = useHeldVoices(pianoPlayer);

  const pressChord = useCallback(
    (key: string, midis: readonly number[]) => {
      if (ready) hold(key, midis);
    },
    [ready, hold],
  );
  const press = useCallback((key: string, midi: number) => pressChord(key, [midi]), [pressChord]);

  return { ready, press, pressChord, release, silence };
}
