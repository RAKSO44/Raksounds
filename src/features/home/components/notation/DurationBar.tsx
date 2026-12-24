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
 *   siguen ahí, ceden un poco de su extremo y el rojo llena todo el hueco, a
 *   su mismo alto y ceñido a sus puntas redondas. El brillo corre seguido de
 *   una a otra, también sobre el rojo: es una sola barra, pero se ve qué dos
 *   figuras la forman.
 *
 * Todo entra y sale con una animación corta: la pastilla crece o se acorta y
 * la unión se abre desde el centro del hueco.
 */
export function DurationBar({ items, width, edgeOf }: DurationBarProps) {
  const { colors } = useTheme();
  const starts = itemStarts(items);
  // Donde empieza y acaba la pastilla de cada nota (los silencios no tienen).
  // Donde hay ligadura, su extremo cede sitio a la unión.
  const left = (index: number) =>
    edgeOf(starts[index]) + GAP / 2 + (index > 0 && isTied(items, index - 1) ? TIE_INSET : 0);
  const right = (index: number) =>
    edgeOf(starts[index] + itemUnits(items[index])) -
    GAP / 2 -
    (isTied(items, index) ? TIE_INSET : 0);

  return (
    <View
      pointerEvents="none"
      style={[styles.track, { width, backgroundColor: colors.progressTrack }]}
    >
      {/* Debajo de las pastillas: sus puntas redondas le dan la forma. */}
      {items.map((_, index) =>
        isTied(items, index) ? (
          <TieJoint
            key={`tie-${index}`}
            from={right(index) - HEIGHT / 2}
            to={left(index + 1) + HEIGHT / 2}
          />
        ) : null,
      )}
      {items.map((item, index) => {
        if (item.rest) return null;
        const plainEnd = edgeOf(starts[index] + figureById(item.figure).units) - GAP / 2;
        return (
          <SoundPill
            key={index}
            left={left(index)}
            width={Math.max(0, right(index) - left(index))}
            joinsBefore={index > 0 && isTied(items, index - 1)}
            joinsAfter={isTied(items, index)}
            plain={item.dotted ? Math.max(0, plainEnd - left(index)) : Number.MAX_SAFE_INTEGER}
          />
        );
      })}
    </View>
  );
}

/** Lo que cede cada pastilla ligada, para que la unión se vea con cuerpo. */
const TIE_INSET = HEIGHT / 4;

/** La unión roja de una ligadura: se abre desde el centro del hueco hasta llenarlo. */
function TieJoint({ from, to }: { from: number; to: number }) {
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
      style={[styles.joint, { backgroundColor: colors.prolongation }, style]}
    >
      <View style={[styles.shine, styles.jointShine, { backgroundColor: colors.progressShine }]} />
    </Animated.View>
  );
}

/**
 * Hasta dónde llega el brillo de una pastilla. Suelta, para antes de su punta;
 * ligada, se pasa de ella (la pastilla lo recorta) y sigue en el de la unión.
 */
const shineInset = (joined: boolean) => (joined ? -HEIGHT / 2 : spacing.sm);

interface SoundPillProps {
  left: number;
  width: number;
  /** Ligada a la nota anterior o a la siguiente: por ese lado el brillo no se corta. */
  joinsBefore: boolean;
  joinsAfter: boolean;
  /** Lo que es la figura misma (azul); lo que sigue es prolongación (rojo). */
  plain: number;
}

/** Un sonido: azul lo que vale la figura y rojo lo que la prolonga. Cambia de largo animado. */
function SoundPill({ left, width, joinsBefore, joinsAfter, plain }: SoundPillProps) {
  const { colors } = useTheme();
  const shown = Math.min(plain, width);
  const x = useSharedValue(left);
  const length = useSharedValue(width);
  const figure = useSharedValue(shown);
  const shineLeft = useSharedValue(shineInset(joinsBefore));
  const shineRight = useSharedValue(shineInset(joinsAfter));

  useEffect(() => {
    x.value = withTiming(left, SLIDE);
    length.value = withTiming(width, SLIDE);
    figure.value = withTiming(shown, SLIDE);
  }, [left, width, shown, x, length, figure]);
  useEffect(() => {
    shineLeft.value = withTiming(shineInset(joinsBefore), SLIDE);
    shineRight.value = withTiming(shineInset(joinsAfter), SLIDE);
  }, [joinsBefore, joinsAfter, shineLeft, shineRight]);

  const pillStyle = useAnimatedStyle(() => ({ left: x.value, width: length.value }));
  const figureStyle = useAnimatedStyle(() => ({ width: figure.value }));
  const shineStyle = useAnimatedStyle(() => ({ left: shineLeft.value, right: shineRight.value }));

  return (
    <Animated.View
      entering={FadeIn.duration(motion.progress)}
      exiting={FadeOut.duration(motion.exit)}
      style={[styles.pill, { backgroundColor: colors.prolongation }, pillStyle]}
    >
      <Animated.View style={[styles.figure, { backgroundColor: colors.secondary }, figureStyle]} />
      <Animated.View
        style={[styles.shine, { backgroundColor: colors.progressShine }, shineStyle]}
      />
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
  joint: {
    position: 'absolute',
    top: 0,
    height: HEIGHT,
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
    height: controls.progressShineHeight,
    borderRadius: radii.pill,
  },
  // De lado a lado y sin puntas: continúa el de las dos pastillas.
  jointShine: {
    left: 0,
    right: 0,
    borderRadius: 0,
  },
});
