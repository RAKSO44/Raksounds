import { useEffect, useRef } from 'react';

import { pushBackHandler } from './browserBack';

/**
 * Variante web de `useHardwareBack`: el "atrás" del navegador (botón, gesto
 * del celular, Alt+←) hace lo mismo que el botón "atrás" de Android.
 *
 * El navegador avisa cuando ya retrocedió, así que aquí un manejador activo
 * SIEMPRE consume el evento: lo que devuelva `onBack` no cuenta. Para no
 * interceptar está `active`.
 */
export function useHardwareBack(onBack: () => boolean, active = true): void {
  const onBackRef = useRef(onBack);
  useEffect(() => {
    onBackRef.current = onBack;
  }, [onBack]);

  useEffect(() => {
    if (!active) return;
    return pushBackHandler(() => {
      onBackRef.current();
    });
  }, [active]);
}
