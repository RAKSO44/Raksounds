import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  FadeIn,
  FadeOut,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { figureById, isTied, itemStarts, itemUnits, RhythmItem } from '@/domain/rhythm';
import { controls, motion, radii, spacing, useTheme } from '@/shared/theme';

const HEIGHT = controls.durationBarHeight;
const GAP = controls.durationBarSoundGap;
const SLIDE = { duration: motion.progress, easing: Easing.out(Easing.cubic) };

interface DurationBarProps {
  items: readonly RhythmItem[];
  /** Ancho en píxeles. */
  width: number;
  /** Dónde empieza el lugar de lo que empieza en `units` (el de la línea rítmica de encima). */
  edgeOf: (units: number) => number;
}

/**
 * Cuánto dura lo que suena, debajo de su línea rítmica: sobre una pista,
 * una pastilla azul de color entero por cada NOTA, bajo su figura y tan larga
 * como vale (como la barra de progreso de los ejercicios); los silencios
 * dejan la pista vacía. Lo que prolonga va en rojo:
 * - El puntillo alarga la pastilla de su figura (es la misma nota, más larga).
 * - La ligadura NO reemplaza a la nota ligada: las dos pastillas azules
 *   siguen ahí y un eslabón rojo las une, montado sobre sus extremos. Se
 *   tocan juntas como un solo sonido, pero se ve qué dos figuras lo forman.
 *
 * Todo entra y sale con una animación corta: la pastilla crece o se acorta y
 * el eslabón se tiende desde el hueco entre las dos.
 */
export function DurationBar({ items, width, edgeOf }: DurationBarProps) {
  const { colors } = useTheme();
  const starts = itemStarts(items);
  // Donde empieza y acaba la pastilla de cada nota (los silencios no tienen).
  const left = (index: number) => edgeOf(starts[index]) + GAP / 2;
  const right = (index: number) => edgeOf(starts[index] + itemUnits(items[index])) - GAP / 2;

  return (
    <View
      pointerEvents="none"
      style={[styles.track, { width, backgroundColor: colors.progressTrack }]}
    >
      {items.map((item, index) => {
        if (item.rest) return null;
        const plainEnd = edgeOf(starts[index] + figureById(item.figure).units) - GAP / 2;
        return (
          <SoundPill
            key={index}
            left={left(index)}
            width={Math.max(0, right(index) - left(index))}
            plain={item.dotted ? Math.max(0, plainEnd - left(index)) : Number.MAX_SAFE_INTEGER}
          />
        );
      })}
      {items.map((_, index) =>
        isTied(items, index) ? (
          <TieLink
            key={`tie-${index}`}
            from={right(index) - LINK_OVERLAP}
            to={left(index + 1) + LINK_OVERLAP}
          />
        ) : null,
      )}
    </View>
  );
}

/** Lo que el eslabón de la ligadura se monta sobre cada pastilla que une. */
const LINK_OVERLAP = HEIGHT;
/** Alto del eslabón: más fino que las pastillas, para que se lea como una unión. */
const LINK_HEIGHT = HEIGHT / 2;

/** El eslabón rojo de una ligadura: se tiende desde el centro del hueco hasta cubrirlo. */
function TieLink({ from, to }: { from: number; to: number }) {
  const { colors } = useTheme();
  const center = (from + to) / 2;
  const length = useSharedValue(0);

  useEffect(() => {
    length.value = withTiming(to - from, SLIDE);
  }, [from, to, length]);

  const style = useAnimatedStyle(() => ({
    left: center - length.value / 2,
    width: length.value,
  }));

  return (
    <Animated.View
      exiting={FadeOut.duration(motion.exit)}
      style={[styles.link, { backgroundColor: colors.prolongation }, style]}
    />
  );
}

interface SoundPillProps {
  left: number;
  width: number;
  /** Lo que es la figura misma (azul); lo que sigue es prolongación (rojo). */
  plain: number;
}

/** Un sonido: azul lo que vale la figura y rojo lo que la prolonga. Cambia de largo animado. */
function SoundPill({ left, width, plain }: SoundPillProps) {
  const { colors } = useTheme();
  const shown = Math.min(plain, width);
  const x = useSharedValue(left);
  const length = useSharedValue(width);
  const figure = useSharedValue(shown);

  useEffect(() => {
    x.value = withTiming(left, SLIDE);
    length.value = withTiming(width, SLIDE);
    figure.value = withTiming(shown, SLIDE);
  }, [left, width, shown, x, length, figure]);

  const pillStyle = useAnimatedStyle(() => ({ left: x.value, width: length.value }));
  const figureStyle = useAnimatedStyle(() => ({ width: figure.value }));

  return (
    <Animated.View
      entering={FadeIn.duration(motion.progress)}
      exiting={FadeOut.duration(motion.exit)}
      style={[styles.pill, { backgroundColor: colors.prolongation }, pillStyle]}
    >
      <Animated.View style={[styles.figure, { backgroundColor: colors.secondary }, figureStyle]} />
      <View style={[styles.shine, { backgroundColor: colors.progressShine }]} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  track: {
    height: HEIGHT,
    borderRadius: radii.pill,
    overflow: 'hidden',
  },
  pill: {
    position: 'absolute',
    top: 0,
    height: HEIGHT,
    borderRadius: radii.pill,
    overflow: 'hidden',
  },
  link: {
    position: 'absolute',
    top: (HEIGHT - LINK_HEIGHT) / 2,
    height: LINK_HEIGHT,
    borderRadius: radii.pill,
  },
  figure: {
    position: 'absolute',
    top: 0,
    left: 0,
    bottom: 0,
  },
  shine: {
    position: 'absolute',
    top: controls.progressShineInset,
    left: spacing.sm,
    right: spacing.sm,
    height: controls.progressShineHeight,
    borderRadius: radii.pill,
  },
});
