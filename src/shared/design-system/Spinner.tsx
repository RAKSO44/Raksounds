import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  SharedValue,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

import { controls, motion, radii } from '@/shared/theme';

/** Dónde va cada barra dentro del ciclo: desfasadas, se leen como una voz. */
const PHASES = [0, 0.19, 0.39, 0.61] as const;

/** Las barras del micrófono, moviéndose mientras se guarda o se envía algo. */
export function Spinner({ color }: { color: string }) {
  const clock = useSharedValue(0);

  useEffect(() => {
    clock.value = withRepeat(
      withTiming(1, { duration: motion.loadingCycle, easing: Easing.linear }),
      -1,
    );
    return () => cancelAnimation(clock);
  }, [clock]);

  return (
    <View style={styles.row}>
      {PHASES.map((phase) => (
        <Bar key={phase} phase={phase} color={color} clock={clock} />
      ))}
    </View>
  );
}

interface BarProps {
  phase: number;
  color: string;
  clock: SharedValue<number>;
}

function Bar({ phase, color, clock }: BarProps) {
  const style = useAnimatedStyle(() => {
    const wave = 0.5 - 0.5 * Math.cos(2 * Math.PI * (clock.value + phase));
    const span = controls.loadingBarMaxHeight - controls.loadingBarMinHeight;
    return { height: controls.loadingBarMinHeight + span * wave };
  });
  return <Animated.View style={[styles.bar, { backgroundColor: color }, style]} />;
}

const styles = StyleSheet.create({
  row: {
    height: controls.loadingBarMaxHeight,
    flexDirection: 'row',
    alignItems: 'center',
    gap: controls.loadingBarGap,
  },
  bar: {
    width: controls.loadingBarWidth,
    borderRadius: radii.pill,
  },
});
