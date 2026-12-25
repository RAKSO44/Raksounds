import { useEffect, useState } from 'react';
import { LayoutChangeEvent, StyleSheet, Text, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';

import { controls, easeOut, motion, spacing, typography, useTheme } from '@/shared/theme';

import { useRollingNumber } from './useRollingNumber';
import { XpMedal } from './XpMedal';

interface XpCounterProps {
  value: number;
  /** El último total que el usuario ya vio: de ahí sube hasta `value`. */
  seen: number;
  /** La pantalla está a la vista: lo ganado fuera de ella espera para sumarse. */
  active: boolean;
  /** Muestra al lado cuánto subió ("+5"). */
  showGain?: boolean;
}

/**
 * La experiencia total en la cabecera: la medalla y su número, sin nada más.
 *
 * El "+N" abre su hueco a la derecha y lo cierra al irse: la medalla se desliza
 * a un lado y vuelve a su sitio, en vez de saltar.
 */
export function XpCounter({ value, seen, active, showGain = false }: XpCounterProps) {
  const { colors } = useTheme();
  const shown = useRollingNumber({
    from: seen,
    to: value,
    active,
    delay: motion.screenCover,
    duration: motion.xpRoll,
  });
  const gain = value - seen;

  const open = showGain && active && gain > 0;
  // El texto sigue puesto mientras se recoge, cuando `gain` ya es 0.
  const [shownGain, setShownGain] = useState(0);
  if (open && shownGain !== gain) setShownGain(gain);
  if (!active && shownGain !== 0) setShownGain(0);
  const [gainWidth, setGainWidth] = useState(0);

  const reveal = useSharedValue(0);
  useEffect(() => {
    if (open) {
      reveal.value = withDelay(
        motion.screenCover,
        withTiming(1, { duration: motion.enter, easing: easeOut }),
      );
    } else {
      // Sin la pantalla a la vista se cierra ya: los fotogramas de una animación
      // en una pestaña oculta pueden no llegar, y se vería al volver.
      reveal.value = active ? withTiming(0, { duration: motion.xpGainExit, easing: easeOut }) : 0;
    }
  }, [open, active, reveal]);
  const slotStyle = useAnimatedStyle(() => ({
    width: reveal.value * gainWidth,
    opacity: reveal.value,
  }));

  return (
    <View style={styles.row}>
      <View accessible accessibilityLabel={`${value} puntos de experiencia`} style={styles.counter}>
        <XpMedal size={controls.appIconSize} />
        <View>
          {/* El sitio lo reserva el total final, invisible: cada cifra mide
              distinto y, al subir, la medalla temblaba. */}
          <Text aria-hidden style={[styles.value, styles.sizer]}>
            {value}
          </Text>
          <Text style={[styles.value, styles.rolling, { color: colors.xpOnBrand }]}>{shown}</Text>
        </View>
      </View>
      {shownGain > 0 && (
        <Animated.View style={[styles.slot, slotStyle]}>
          {/* Más ancho que su hueco: así el texto se mide entero y no se parte. */}
          <View style={styles.gainRow}>
            <View
              style={styles.gainBox}
              onLayout={(event: LayoutChangeEvent) => setGainWidth(event.nativeEvent.layout.width)}
            >
              <Text style={[styles.gain, { color: colors.textOnBrand }]}>+{shownGain}</Text>
            </View>
          </View>
        </Animated.View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  slot: {
    overflow: 'hidden',
  },
  gainRow: {
    width: controls.xpTextMaxWidth,
    flexDirection: 'row',
  },
  gainBox: {
    paddingLeft: spacing.md,
  },
  counter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  value: {
    ...typography.headerTitle,
    flexShrink: 0,
  },
  sizer: {
    opacity: 0,
  },
  // Más ancho que su sitio: una cifra intermedia puede medir más que la final.
  rolling: {
    position: 'absolute',
    left: 0,
    width: controls.xpTextMaxWidth,
  },
  gain: {
    ...typography.note,
    flexShrink: 0,
  },
});
