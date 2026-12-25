import { useCallback, useMemo, useState } from 'react';
import { LayoutChangeEvent, StyleSheet, useWindowDimensions } from 'react-native';
import { useSharedValue } from 'react-native-reanimated';

import { KeyboardKey } from '@/domain/music-theory';
import { hapticPressIn } from '@/shared/haptics';
import { controls, radii, spacing } from '@/shared/theme';

import { createPressGesture } from './pressGesture';

/**
 * Lo común a los teclados dibujados en la app (Librería, corrección de
 * entonación y teoría): cuánto mide una tecla, dónde va y cómo se hunde. Cómo se
 * pinta cada una lo decide su teclado, con `PianoKeyBody`.
 */

/** El ancho de una tecla blanca para que quepan `whiteKeyCount` en el contenedor. */
export function usePianoWidth(whiteKeyCount: number) {
  const { width: windowWidth } = useWindowDimensions();
  const [measured, setMeasured] = useState(0);
  const onLayout = useCallback(
    (event: LayoutChangeEvent) => setMeasured(event.nativeEvent.layout.width),
    [],
  );
  // Hasta medir el contenedor se estima con el ancho de la ventana menos los
  // márgenes de la pantalla: así el teclado sale en el primer fotograma, sin
  // un hueco que luego "salta".
  const available = measured > 0 ? measured : windowWidth - 2 * spacing.md;
  const unit = Math.min(available / whiteKeyCount, controls.pianoWhiteKeyMaxWidth);
  return { unit, totalWidth: unit * whiteKeyCount, onLayout };
}

/** Sitio y tamaño de una tecla; `unit` son los píxeles de una blanca. */
export function pianoKeyFrame({ black, left, width }: KeyboardKey, unit: number) {
  return {
    left: left * unit,
    width: width * unit,
    height: black ? controls.pianoHeight * controls.pianoBlackKeyRatio : controls.pianoHeight,
  };
}

interface PianoKeyPressOptions {
  enabled: boolean;
  /** Ver `createPressGesture`. */
  yieldsToScroll?: boolean;
  onPressIn: () => void;
  onPressOut?: () => void;
}

/** Una tecla se hunde en el acto, con un golpe háptico, y suena al tocarla. */
export function usePianoKeyPress({
  enabled,
  yieldsToScroll,
  onPressIn,
  onPressOut,
}: PianoKeyPressOptions) {
  const pressOffset = useSharedValue(0);
  const gesture = useMemo(
    () =>
      createPressGesture({
        yieldsToScroll,
        enabled,
        onPressIn: () => {
          // eslint-disable-next-line react-hooks/immutability -- mutar .value es la API de shared values de reanimated
          pressOffset.value = controls.pianoKeyLip;
          hapticPressIn();
          onPressIn();
        },
        onPressOut: () => {
          // eslint-disable-next-line react-hooks/immutability -- ídem
          pressOffset.value = 0;
          onPressOut?.();
        },
      }),
    [enabled, yieldsToScroll, onPressIn, onPressOut, pressOffset],
  );
  return { pressOffset, gesture };
}

export const pianoStyles = StyleSheet.create({
  measure: {
    alignSelf: 'stretch',
    alignItems: 'center',
    minHeight: controls.pianoHeight,
  },
  keyboard: {
    height: controls.pianoHeight,
    borderRadius: radii.sm,
    overflow: 'hidden',
  },
  key: {
    position: 'absolute',
    top: 0,
  },
  whiteKey: {
    // Ranura entre teclas: deja ver el fondo del teclado como línea divisoria.
    borderLeftWidth: StyleSheet.hairlineWidth,
    borderRightWidth: StyleSheet.hairlineWidth,
    borderColor: 'transparent',
  },
  blackKey: {
    zIndex: 1,
  },
});
