import { useCallback, useEffect, useRef } from 'react';

import { isRoundCleared } from '@/domain/ear-training';
// Punto de composición con la implementación real de los efectos.
import { soundEffects } from '@/infrastructure/audio/soundEffects';
import { hapticError, hapticSuccess } from '@/shared/haptics';
import { useSoundTrigger } from '@/shared/sound';

/** Efectos de sonido de los ejercicios. */
const useSoundEffects = () => useSoundTrigger(soundEffects);

/** Lo que se oye y se siente al corregir una respuesta. */
export function useAnswerFeedback(): (hit: boolean) => void {
  const play = useSoundEffects();
  return useCallback(
    (hit: boolean) => {
      if (hit) hapticSuccess();
      else hapticError();
      play(hit ? 'success' : 'error');
    },
    [play],
  );
}

/**
 * Suena UNA vez al aparecer el resultado de una ronda: "superada" o "no
 * superada" según `isRoundCleared`, el mismo corte que colorea el porcentaje.
 * Con `null` (resumen ilegible) no suena nada.
 */
export function useRoundEndSound(accuracy: number | null): void {
  const play = useSoundEffects();
  // El resultado no cambia mientras la pantalla vive; el ref evita que un
  // repintado (o el doble efecto del modo estricto) lo haga sonar otra vez.
  const played = useRef(false);

  useEffect(() => {
    if (accuracy === null || played.current) return;
    played.current = true;
    play(isRoundCleared(accuracy) ? 'cleared' : 'failed');
  }, [accuracy, play]);
}
