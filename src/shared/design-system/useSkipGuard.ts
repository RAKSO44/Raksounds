import { useCallback, useEffect, useMemo, useRef } from 'react';

import { motion } from '@/shared/theme';

export interface SkipGuard {
  /** Se acaba de pulsar "Reintentar". */
  arm: () => void;
  /** Aún es pronto: lo que llegue ahora es el segundo golpe de un doble toque. */
  isArmed: () => boolean;
}

/**
 * "Saltar" aparece justo donde estaba "Reintentar": sin esta pausa, un doble
 * toque dejaba atrás el ejercicio que se quería corregir.
 */
export function useSkipGuard(): SkipGuard {
  const armed = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const arm = useCallback(() => {
    armed.current = true;
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      armed.current = false;
    }, motion.doubleTap);
  }, []);
  const isArmed = useCallback(() => armed.current, []);
  return useMemo(() => ({ arm, isArmed }), [arm, isArmed]);
}
