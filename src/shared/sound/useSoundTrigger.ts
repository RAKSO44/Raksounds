import { useCallback, useEffect } from 'react';

import { ISoundEffects, SoundEffect } from '@/domain/audio';
import { useSettingsStore } from '@/shared/settings';

/**
 * El disparador de los efectos de acierto, error y fin de ronda. Precarga al
 * montar (memoizado en el motor, así que cada pantalla puede llamarlo).
 *
 * Respeta el ajuste "Efectos de sonido": se lee al disparar (no al montar),
 * igual que la háptica, para que el disparador no cambie de identidad.
 */
export function useSoundTrigger(effects: ISoundEffects): (effect: SoundEffect) => void {
  useEffect(() => {
    effects.load();
  }, [effects]);

  return useCallback(
    (effect: SoundEffect) => {
      if (!useSettingsStore.getState().soundEffectsEnabled) return;
      effects.play(effect);
    },
    [effects],
  );
}
