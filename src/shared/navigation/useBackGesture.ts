import { useCallback, useEffect, useState } from 'react';
import { usePreventRemove } from 'expo-router/react-navigation';

import { useHardwareBack } from './useHardwareBack';

/**
 * Hace que el gesto de "atrás" del sistema signifique lo que la pantalla
 * decida (`onBack`) en vez de cerrarla: el botón atrás de Android y el
 * deslizar desde el borde de iOS. La variante `.web.ts` hace lo mismo con el
 * "atrás" del navegador.
 *
 * Devuelve `leave(then)`: la única forma de salir a propósito. Suelta el
 * bloqueo y, ya sin él, ejecuta `then` (p. ej. `router.back()`); llamar a
 * `router.back()` directamente volvería a caer en `onBack`.
 *
 * Android va por `useHardwareBack` además de `usePreventRemove`: los
 * manejadores de `BackHandler` corren del más reciente al más antiguo, y uno
 * de una pantalla de debajo (el Home cierra su tarjeta abierta) se adelantaría
 * al de la navegación.
 */
export function useBackGesture(onBack: () => void): (then: () => void) => void {
  const [exit, setExit] = useState<(() => void) | null>(null);
  const guarded = exit === null;

  useHardwareBack(
    useCallback(() => {
      if (!guarded) return false;
      onBack();
      return true;
    }, [guarded, onBack]),
  );
  usePreventRemove(guarded, onBack);

  // Corre después del render que soltó el bloqueo: el `usePreventRemove` de
  // ese render ya deja pasar la salida.
  useEffect(() => {
    exit?.();
  }, [exit]);

  return useCallback((then: () => void) => setExit(() => then), []);
}
