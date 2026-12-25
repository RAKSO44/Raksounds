import { useCallback, useEffect, useMemo, useRef } from 'react';

import { countReplays } from '@/domain/ear-training';
import { activeNow } from '@/shared/usage';

export interface ExerciseMeter {
  /**
   * Registra que SONÓ una nota del ejercicio en curso, identificada por la
   * tecla que la disparó. Cuáles de esas escuchas son repeticiones lo decide
   * `countReplays`: la primera vez de cada tecla no cuenta.
   */
  registerListen: (key: string) => void;
  /** Lo medido hasta ahora en el ejercicio en curso. */
  read: () => { readonly elapsedMs: number; readonly replayCount: number };
}

/**
 * Cuánto se tarda y cuánto se repite en el ejercicio en curso. `turn` lo
 * identifica: al cambiar (otro ejercicio, un reintento) se empieza de cero. Vive
 * en refs: nada de esto se pinta hasta el resumen.
 */
export function useExerciseMeter(turn: string): ExerciseMeter {
  // Se sella en un efecto (no durante el render) porque leer el reloj al
  // renderizar daría un tiempo distinto en cada repintado; además así el
  // cronómetro se reinicia solo al cambiar de ejercicio, incluido el primero.
  const startedAt = useRef(0);
  const listened = useRef<string[]>([]);
  useEffect(() => {
    startedAt.current = activeNow();
    listened.current = [];
  }, [turn]);

  const registerListen = useCallback((key: string) => {
    listened.current.push(key);
  }, []);
  const read = useCallback(
    () => ({
      elapsedMs: activeNow() - startedAt.current,
      replayCount: countReplays(listened.current),
    }),
    [],
  );
  return useMemo(() => ({ registerListen, read }), [registerListen, read]);
}
