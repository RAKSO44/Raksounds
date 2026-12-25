import { useEffect } from 'react';
import { StyleSheet } from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';

import { controls, radii, useTheme } from '@/shared/theme';

import { Playhead } from '../../hooks/useBarPlayback';

interface PlayheadLineProps {
  playhead: Playhead;
  /** Lo que recorre, en píxeles. */
  width: number;
  height: number;
  /**
   * Por dónde pasa (el centro de la línea) en cada instante, de 0 a 1. Sin
   * esto va recto de punta a punta.
   */
  stops?: { at: readonly number[]; x: readonly number[] };
}

/**
 * La línea roja que recorre una línea rítmica mientras suena: llega al final
 * justo cuando termina lo que suena. Es el pulso avanzando. Con `stops`
 * (líneas con compases) pasa por cada nota en su pulso.
 */
export function PlayheadLine({ playhead, width, height, stops }: PlayheadLineProps) {
  const { colors } = useTheme();
  const progress = useSharedValue(0);
  const { take, delayMs, durationMs } = playhead;

  useEffect(() => {
    cancelAnimation(progress);
    progress.value = 0;
    progress.value = withDelay(
      delayMs,
      withTiming(1, { duration: durationMs, easing: Easing.linear }),
    );
  }, [take, delayMs, durationMs, progress]);

  const half = controls.durationCursorWidth / 2;
  const at = stops?.at ?? [0, 1];
  const x = stops?.x ?? [half, width - half];
  const style = useAnimatedStyle(() => ({
    transform: [{ translateX: interpolate(progress.value, [...at], [...x]) - half }],
  }));

  return (
    <Animated.View
      pointerEvents="none"
      style={[styles.playhead, { height, backgroundColor: colors.heart }, style]}
    />
  );
}

const styles = StyleSheet.create({
  playhead: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: controls.durationCursorWidth,
    borderRadius: radii.pill,
  },
});
