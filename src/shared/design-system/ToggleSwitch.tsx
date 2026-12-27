import { useEffect, useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import { GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { hapticPressIn } from '@/shared/haptics';
import { controls, easeOut, elevation, motion, radii, spacing, useTheme } from '@/shared/theme';

import { createPressGesture, SCROLL_TOUCH_ACTION } from './pressGesture';

interface ToggleSwitchProps {
  accessibilityLabel: string;
  value: boolean;
  onValueChange: (value: boolean) => void;
}

/** Lo que recorre la ficha de apagado a encendido. */
const TRAVEL = controls.toggleWidth - controls.toggleThumbWidth - spacing.xs * 2;

/**
 * Interruptor con el relieve de los botones: una pista sobre su labio, que se
 * hunde al pulsarla, y una ficha blanca que se desliza al otro lado.
 */
export function ToggleSwitch({ accessibilityLabel, value, onValueChange }: ToggleSwitchProps) {
  const { colors } = useTheme();
  const on = useSharedValue(value ? 1 : 0);
  const pressed = useSharedValue(0);

  useEffect(() => {
    on.value = withTiming(value ? 1 : 0, { duration: motion.toggle, easing: easeOut });
  }, [value, on]);

  const gesture = useMemo(
    () =>
      createPressGesture({
        yieldsToScroll: true,
        enabled: true,
        onPressIn: () => {
          // eslint-disable-next-line react-hooks/immutability -- mutar .value es la API de shared values de reanimated
          pressed.value = 1;
          hapticPressIn();
        },
        onPress: () => onValueChange(!value),
        onPressOut: () => {
          // eslint-disable-next-line react-hooks/immutability -- ídem
          pressed.value = 0;
        },
      }).hitSlop(spacing.sm),
    [pressed, onValueChange, value],
  );

  const { brand, brandShadow, toggleOff, toggleOffShadow } = colors;
  const lipStyle = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(on.value, [0, 1], [toggleOffShadow, brandShadow]),
  }));
  const trackStyle = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(on.value, [0, 1], [toggleOff, brand]),
    transform: [{ translateY: pressed.value * elevation.buttonLip }],
  }));
  const thumbStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: on.value * TRAVEL }],
  }));

  return (
    <GestureDetector gesture={gesture} touchAction={SCROLL_TOUCH_ACTION}>
      <View
        accessible
        accessibilityRole="switch"
        accessibilityLabel={accessibilityLabel}
        aria-checked={value}
        onAccessibilityTap={() => onValueChange(!value)}
        style={styles.root}
      >
        <Animated.View style={[styles.lip, lipStyle]} />
        <Animated.View style={[styles.track, trackStyle]}>
          <Animated.View
            style={[styles.thumb, { backgroundColor: colors.textOnBrand }, thumbStyle]}
          />
        </Animated.View>
      </View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  root: {
    width: controls.toggleWidth,
    height: controls.toggleHeight + elevation.buttonLip,
  },
  lip: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: elevation.buttonLip,
    bottom: 0,
    borderRadius: radii.pill,
  },
  track: {
    height: controls.toggleHeight,
    padding: spacing.xs,
    borderRadius: radii.pill,
  },
  thumb: {
    flex: 1,
    width: controls.toggleThumbWidth,
    borderRadius: radii.sm,
  },
});
