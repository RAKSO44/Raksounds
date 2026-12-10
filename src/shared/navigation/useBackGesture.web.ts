import { useCallback, useEffect, useRef } from 'react';

/**
 * Variante web de `useBackGesture`: el "atrás" del navegador (botón, gesto
 * del trackpad, Alt+←) hace lo que la pantalla decida (`onBack`).
 *
 * El navegador no deja cancelar un "atrás", y Expo Router lo atiende
 * reiniciando la navegación sin avisar a la pantalla. Por eso, al montarse,
 * se apila una entrada "guardia" idéntica a la actual (misma URL y mismo
 * estado): el "atrás" solo consume la guardia, este manejador lo captura
 * antes que Expo Router (fase de captura + `stopImmediatePropagation`),
 * vuelve a poner la guardia y llama a `onBack`.
 *
 * `leave(then)` quita la guardia (un "atrás" que se traga) y después ejecuta
 * `then`: así `router.back()` vuelve de verdad a la pantalla anterior.
 */
export function useBackGesture(onBack: () => void): (then: () => void) => void {
  const onBackRef = useRef(onBack);
  useEffect(() => {
    onBackRef.current = onBack;
  }, [onBack]);
  // Lo que se ejecuta cuando el navegador termina de quitar la guardia.
  const exitRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    const pushGuard = () => window.history.pushState(window.history.state, '', window.location.href);
    pushGuard();

    const onPopState = (event: PopStateEvent) => {
      event.stopImmediatePropagation();
      const exit = exitRef.current;
      if (exit !== null) {
        window.removeEventListener('popstate', onPopState, true);
        exit();
        return;
      }
      pushGuard();
      onBackRef.current();
    };
    window.addEventListener('popstate', onPopState, true);
    return () => window.removeEventListener('popstate', onPopState, true);
  }, []);

  return useCallback((then: () => void) => {
    if (exitRef.current !== null) return;
    exitRef.current = then;
    window.history.back();
  }, []);
}
