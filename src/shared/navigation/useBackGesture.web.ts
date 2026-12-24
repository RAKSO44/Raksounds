import { useCallback } from 'react';

import { useHardwareBack } from './useHardwareBack';

/**
 * Variante web de `useBackGesture`: el "atrás" del navegador hace lo que la
 * pantalla decida (`onBack`). Aquí no hay bloqueo que soltar: `router.back()`
 * no pasa por los manejadores, así que `leave(then)` solo ejecuta `then`.
 */
export function useBackGesture(onBack: () => void): (then: () => void) => void {
  useHardwareBack(
    useCallback(() => {
      onBack();
      return true;
    }, [onBack]),
  );
  return useCallback((then: () => void) => then(), []);
}
