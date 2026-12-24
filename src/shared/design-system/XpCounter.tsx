import { StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInLeft, FadeOut } from 'react-native-reanimated';

import { controls, motion, spacing, typography, useTheme } from '@/shared/theme';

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

/** La experiencia total en la cabecera: la medalla y su número, sin nada más. */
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

  return (
    <View style={styles.row}>
      <View accessible accessibilityLabel={`${value} puntos de experiencia`} style={styles.counter}>
        <XpMedal size={controls.appIconSize} />
        <Text style={[styles.value, { color: colors.xpOnBrand }]}>{shown}</Text>
      </View>
      {showGain && active && gain > 0 && (
        <Animated.Text
          entering={FadeInLeft.duration(motion.enter).delay(motion.screenCover)}
          exiting={FadeOut.duration(motion.exit)}
          style={[styles.gain, { color: colors.textOnBrand }]}
        >
          +{gain}
        </Animated.Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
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
  gain: {
    ...typography.note,
    flexShrink: 0,
  },
});
