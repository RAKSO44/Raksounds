import { useCallback, useEffect, useRef } from 'react';
import { LayoutChangeEvent } from 'react-native';

import { spacing } from '@/shared/theme';

/**
 * Trae a la vista un bloque cada vez que cambia `trigger` (otra escala: los
 * botones de las notas se reacomodan y pueden quedar bajo el borde).
 *
 * El bloque debe ser hijo directo del contenido del ScrollView: su `onLayout`
 * da entonces su posición en el contenido. Se revela al medirse ya con su
 * forma nueva; si mide lo mismo no habrá `onLayout`, y se revela igual un
 * fotograma después. Al montar no se mueve nada.
 */
export function useRevealOnChange(trigger: unknown, reveal: (bottom: number) => void) {
  const bottom = useRef(0);
  const pending = useRef(false);
  const mounted = useRef(false);

  useEffect(() => {
    if (!mounted.current) {
      mounted.current = true;
      return;
    }
    pending.current = true;
    const frame = requestAnimationFrame(() => reveal(bottom.current));
    return () => cancelAnimationFrame(frame);
  }, [trigger, reveal]);

  return useCallback(
    (event: LayoutChangeEvent) => {
      const { y, height } = event.nativeEvent.layout;
      bottom.current = y + height + spacing.md;
      if (!pending.current) return;
      pending.current = false;
      reveal(bottom.current);
    },
    [reveal],
  );
}
