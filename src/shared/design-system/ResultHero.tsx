import { ReactNode, useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  FadeIn,
  FadeInDown,
  SharedValue,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';
import { MaterialCommunityIcons } from '@expo/vector-icons';

import { XpAward } from '@/domain/experience';
import { hapticPressIn } from '@/shared/haptics';
import { controls, motion, spacing, typography, useTheme } from '@/shared/theme';

import { useRollingNumber } from './useRollingNumber';
import { XpMedal } from './XpMedal';

const NOTES = 8;
const NOTE_ICONS = ['music-note-eighth', 'music-note-quarter'] as const;

interface ResultHeroProps {
  /** Lo que dio la actividad; vacío, el titular va sin medalla. */
  awards: readonly XpAward[];
  title: string;
  /** El detalle del titular, en una o dos líneas. */
  caption?: string;
}

/**
 * Lo primero de todo resultado: lo que te LLEVAS (la medalla y sus puntos) y el
 * titular de cómo fue. Las cifras van debajo, en `ResultStat`.
 *
 * La medalla cae y se posa con un golpe; en ese momento salen unas pocas notas
 * y la cifra sube. Ocurre una vez y se queda quieto.
 */
export function ResultHero({ awards, title, caption }: ResultHeroProps) {
  const { colors } = useTheme();
  const total = awards.reduce((sum, award) => sum + award.points, 0);

  return (
    <View style={styles.hero}>
      {total > 0 && <Reward points={total} />}
      <Text style={[styles.title, { color: colors.textPrimary }]}>{title}</Text>
      {caption !== undefined && (
        <Text style={[styles.caption, { color: colors.textSecondary }]}>{caption}</Text>
      )}
    </View>
  );
}

function Reward({ points }: { points: number }) {
  const { colors } = useTheme();
  const drop = useSharedValue(0);
  const burst = useSharedValue(0);
  const shown = useRollingNumber({
    from: 1,
    to: points,
    delay: motion.rewardDrop,
    duration: motion.rewardRoll,
  });

  useEffect(() => {
    drop.value = withTiming(1, { duration: motion.rewardDrop, easing: Easing.in(Easing.quad) });
    burst.value = withDelay(
      motion.rewardDrop,
      withTiming(1, { duration: motion.rewardBurst, easing: Easing.out(Easing.cubic) }),
    );
    const landed = setTimeout(hapticPressIn, motion.rewardDrop);
    return () => clearTimeout(landed);
  }, [drop, burst]);

  const medalStyle = useAnimatedStyle(() => ({
    opacity: Math.min(1, drop.value * 2),
    transform: [{ translateY: (drop.value - 1) * controls.rewardDropHeight }],
  }));

  return (
    <View
      accessible
      accessibilityLabel={`Ganaste ${points} puntos de experiencia`}
      style={styles.reward}
    >
      <View style={styles.stage}>
        {Array.from({ length: NOTES }, (_, index) => (
          <FlyingNote key={index} index={index} burst={burst} />
        ))}
        <Animated.View style={medalStyle}>
          <XpMedal size={controls.rewardMedalSize} />
        </Animated.View>
      </View>
      <Animated.Text
        entering={FadeIn.duration(motion.enter).delay(motion.rewardDrop)}
        style={[styles.points, { color: colors.xpText }]}
      >
        +{shown} XP
      </Animated.Text>
    </View>
  );
}

/** Una nota que sale de detrás de la medalla y se desvanece al alejarse. */
function FlyingNote({ index, burst }: { index: number; burst: SharedValue<number> }) {
  const { colors } = useTheme();
  const angle = ((index + 0.5) / NOTES) * 2 * Math.PI;
  // Unas llegan más lejos que otras: un anillo perfecto parecería un reloj.
  const reach = controls.rewardNoteReach * (index % 2 === 0 ? 1 : 0.8);
  const color = [colors.xpMedalFace, colors.brand, colors.secondary][index % 3];

  const style = useAnimatedStyle(() => ({
    opacity: burst.value === 0 ? 0 : 1 - burst.value ** 3,
    transform: [
      { translateX: Math.cos(angle) * reach * burst.value },
      { translateY: Math.sin(angle) * reach * burst.value },
    ],
  }));

  return (
    <Animated.View style={[styles.note, style]}>
      <MaterialCommunityIcons
        name={NOTE_ICONS[index % NOTE_ICONS.length]}
        size={controls.rewardNoteSize}
        color={color}
      />
    </Animated.View>
  );
}

/** Un bloque del resultado que entra tras el titular, escalonado por su posición. */
export function ResultRow({ index, children }: { index: number; children: ReactNode }) {
  return (
    <Animated.View
      entering={FadeInDown.duration(motion.enter).delay(
        motion.rewardDrop + index * motion.resultStagger,
      )}
    >
      {children}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  hero: {
    alignItems: 'center',
    gap: spacing.xs,
    paddingTop: spacing.md,
    paddingBottom: spacing.sm,
  },
  reward: {
    alignItems: 'center',
  },
  stage: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  note: {
    position: 'absolute',
  },
  points: {
    ...typography.noteLarge,
    textAlign: 'center',
  },
  title: {
    ...typography.stat,
    textAlign: 'center',
  },
  caption: {
    ...typography.chip,
    textAlign: 'center',
  },
});
