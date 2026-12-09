import { RefObject, useCallback, useEffect, useRef } from 'react';
import {
  LayoutChangeEvent,
  NativeScrollEvent,
  NativeSyntheticEvent,
  ScrollView,
} from 'react-native';

export interface RevealScroll {
  scrollRef: RefObject<ScrollView | null>;
  onScrollLayout: (event: LayoutChangeEvent) => void;
  onScroll: (event: NativeSyntheticEvent<NativeScrollEvent>) => void;
  /**
   * Desplaza lo justo para que se vea hasta `bottom` (medido desde el inicio
   * del contenido, sin su padding superior `offset`). Si ya se ve, no se mueve.
   */
  reveal: (bottom: number) => void;
}

/**
 * Un `ScrollView` que puede traer a la vista algo que quedó por debajo (un
 * globo, el detalle de una figura, los botones de una escala).
 *
 * `resetKey` es la `key` del ScrollView si se remonta (cada hoja de la
 * teoría): uno nuevo empieza arriba, y la posición recordada del anterior
 * debe olvidarse. Si no, `reveal` creía que la hoja seguía desplazada, daba lo
 * pedido por visible y no se movía hasta que el usuario hacía scroll a mano.
 */
export function useRevealScroll(offset: number, resetKey?: unknown): RevealScroll {
  const ref = useRef<ScrollView>(null);
  const viewport = useRef(0);
  const scrollY = useRef(0);

  useEffect(() => {
    scrollY.current = 0;
  }, [resetKey]);

  const onLayout = useCallback((event: LayoutChangeEvent) => {
    viewport.current = event.nativeEvent.layout.height;
  }, []);

  const onScroll = useCallback((event: NativeSyntheticEvent<NativeScrollEvent>) => {
    scrollY.current = event.nativeEvent.contentOffset.y;
  }, []);

  const reveal = useCallback(
    (bottom: number) => {
      const target = offset + bottom - viewport.current;
      if (target > scrollY.current) ref.current?.scrollTo({ y: target, animated: true });
    },
    [offset],
  );

  return { scrollRef: ref, onScrollLayout: onLayout, onScroll, reveal };
}
