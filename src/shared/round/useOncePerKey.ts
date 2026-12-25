import { useCallback, useRef } from 'react';

/**
 * Deja pasar una sola vez cada clave. Un doble toque en "Comprobar" son dos
 * llamadas antes de que React repinte: las dos ven todavía la fase anterior, y
 * sin esto la respuesta contaría (y sonaría) dos veces.
 */
export function useOncePerKey(): (key: string) => boolean {
  const last = useRef<string | null>(null);
  return useCallback((key: string) => {
    if (last.current === key) return false;
    last.current = key;
    return true;
  }, []);
}
