import { ReactNode, useEffect, useMemo, useState } from 'react';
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

import { splitAwards, XpAward, XpConcept } from '@/domain/experience';
import { hapticPressIn } from '@/shared/haptics';
import { controls, easeOut, motion, spacing, typography, useTheme } from '@/shared/theme';

import { useRollingNumber } from './useRollingNumber';
import { XpMedal } from './XpMedal';

const NOTES = 8;
const NOTE_ICONS = ['music-note-eighth', 'music-note-quarter'] as const;

const BONUS_LABELS: Record<Exclude<XpConcept, 'Base'>, string> = {
  PrimeraVez: 'Primera vez',
  Precision: 'Precisión',
  Correccion: 'Errores corregidos',
  Repaso: 'Errores repasados',
};

interface ResultHeroProps {
  /** Lo que dio la actividad; vacío, el titular va sin medalla. */
  awards: readonly XpAward[];
  /** Cómo se llama aquí el bonus de la primera vez ("Nivel superado"). */
  firstTimeLabel?: string;
  title: string;
  /** El detalle del titular, en una o dos líneas. */
  caption?: string;
}

/**
 * Lo primero de todo resultado: lo que te LLEVAS (la medalla y sus puntos) y el
 * titular de cómo fue. Las cifras van debajo, en `ResultStat`.
 *
 * La medalla cae y se posa con un golpe; en ese momento salen unas pocas notas
 * y la cifra sube hasta lo que vale la actividad. Después cada bonus asoma debajo
 * con su nombre y el total lo suma. Ocurre una vez y se queda quieto.
 */
export function ResultHero({
  awards,
  firstTimeLabel = BONUS_LABELS.PrimeraVez,
  title,
  caption,
}: ResultHeroProps) {
  const { colors } = useTheme();
  const total = awards.reduce((sum, award) => sum + award.points, 0);

  return (
    <View style={styles.hero}>
      {total > 0 && <Reward awards={awards} firstTimeLabel={firstTimeLabel} />}
      <Text style={[styles.title, { color: colors.textPrimary }]}>{title}</Text>
      {caption !== undefined && (
        <Text style={[styles.caption, { color: colors.textSecondary }]}>{caption}</Text>
      )}
    </View>
  );
}

interface BonusLine {
  readonly label: string;
  readonly points: number;
}

/**
 * El total por tramos: primero lo normal y luego un tramo por bonus. Sin nada
 * normal (un repaso), el primer bonus sale en cuanto se posa la medalla.
 */
function useTally(base: number, bonuses: readonly BonusLine[]) {
  const firstBonusAt = motion.rewardDrop + (base > 0 ? motion.rewardRoll : 0);
  // Cuántos bonus asomaron ya.
  const [revealed, setRevealed] = useState(0);
  useEffect(() => {
    const timers = bonuses.map((_, index) =>
      setTimeout(() => setRevealed(index + 1), firstBonusAt + index * motion.bonusStep),
    );
    return () => timers.forEach(clearTimeout);
  }, [bonuses, firstBonusAt]);

  const upTo = (count: number) =>
    bonuses.slice(0, count).reduce((sum, { points }) => sum + points, base);
  const shown = useRollingNumber({
    from: Math.max(1, revealed === 0 ? 1 : upTo(revealed - 1)),
    to: Math.max(1, upTo(revealed)),
    delay: revealed === 0 ? motion.rewardDrop : motion.bonusLead,
    duration: revealed === 0 ? motion.rewardRoll : motion.bonusRoll,
  });
  return { shown, revealed };
}

interface RewardProps {
  awards: readonly XpAward[];
  firstTimeLabel: string;
}

function Reward({ awards, firstTimeLabel }: RewardProps) {
  const { colors } = useTheme();
  const { base, bonuses } = useMemo(() => {
    const split = splitAwards(awards);
    const labels = { ...BONUS_LABELS, Base: '', PrimeraVez: firstTimeLabel };
    return {
      base: split.base,
      bonuses: split.bonuses.map(({ concept, points }) => ({ label: labels[concept], points })),
    };
  }, [awards, firstTimeLabel]);
  const { shown, revealed } = useTally(base, bonuses);
  const extra = bonuses.reduce((sum, { points }) => sum + points, 0);
  const drop = useSharedValue(0);
  const burst = useSharedValue(0);

  useEffect(() => {
    drop.value = withTiming(1, { duration: motion.rewardDrop, easing: Easing.in(Easing.quad) });
    burst.value = withDelay(
      motion.rewardDrop,
      withTiming(1, { duration: motion.rewardBurst, easing: easeOut }),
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
      accessibilityLabel={`Ganaste ${base + extra} puntos de experiencia${extra > 0 ? `, ${extra} de bonus` : ''}`}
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
      {bonuses.map(({ label, points }, index) => (
        <Bonus key={label} label={label} points={points} visible={index < revealed} />
      ))}
    </View>
  );
}

/**
 * Un bonus con su nombre, chico y bajo el total. Ocupa su sitio desde el
 * principio: al asomar no empuja el titular.
 */
function Bonus({ label, points, visible }: BonusLine & { visible: boolean }) {
  const { colors } = useTheme();
  const reveal = useSharedValue(0);
  useEffect(() => {
    if (visible) reveal.value = withTiming(1, { duration: motion.enter, easing: easeOut });
  }, [visible, reveal]);
  const style = useAnimatedStyle(() => ({
    opacity: reveal.value,
    transform: [{ translateY: (1 - reveal.value) * spacing.sm }],
  }));
  return (
    <Animated.View style={[styles.bonus, style]}>
      <Text style={[styles.bonusText, { color: colors.xpText }]}>+{points}</Text>
      <Text style={[styles.bonusText, { color: colors.textSecondary }]}>{label}</Text>
    </Animated.View>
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
    paddingBottom: spacing.sm,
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
  bonus: {
    flexDirection: 'row',
    gap: spacing.xs,
  },
  bonusText: {
    ...typography.chip,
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
