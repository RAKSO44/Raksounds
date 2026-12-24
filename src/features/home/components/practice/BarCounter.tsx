import { StyleSheet, Text, View } from 'react-native';

import { beatStrength, BeatStrength, Meter } from '@/domain/rhythm';
import { controls, typography, useTheme } from '@/shared/theme';

interface BarCounterProps {
  meter: Meter;
  /** Los pulsos que hay que tocar: el 1 y, desde ahí, uno cada `every`. */
  every: number;
  /** Cuántos golpes sonaron desde que arrancó el pulso. */
  heard: number;
}

const HEIGHT: Record<BeatStrength, number> = {
  strong: controls.tapMarkStrong,
  semiStrong: controls.tapMarkSemiStrong,
  weak: controls.tapMarkWeak,
};
const LINE_Y = controls.tapMarkStrong / 2;

/**
 * El compás que está sonando, dibujado como en la teoría: una línea entre dos
 * barras, una marca por pulso (más alta cuanto más fuerte) y la cuenta debajo.
 * La marca del pulso que suena se enciende con el golpe: en rojo las que hay
 * que tocar, cuyo número también va en rojo. Cambia solo de color.
 */
export function BarCounter({ meter, every, heard }: BarCounterProps) {
  const { colors } = useTheme();
  const now = heard === 0 ? -1 : (heard - 1) % meter.beats;
  const ink = { backgroundColor: colors.textPrimary };
  return (
    <View
      style={[styles.root, { width: meter.beats * controls.tapMarkStep }]}
      accessible
      accessibilityLabel={`La cuenta: compases de ${meter.beats} pulsos`}
    >
      <View style={[styles.line, ink]} />
      <View style={[styles.bar, styles.start, ink]} />
      <View style={[styles.bar, styles.end, ink]} />
      {Array.from({ length: meter.beats }, (_, beat) => {
        const target = beat % every === 0;
        const height = HEIGHT[beatStrength(meter, beat)];
        const lit = target ? colors.heart : colors.textSecondary;
        return (
          <View key={beat} style={styles.beat}>
            <View
              style={[
                styles.mark,
                {
                  height,
                  marginTop: LINE_Y - height / 2,
                  backgroundColor: beat === now ? lit : colors.progressTrack,
                },
              ]}
            />
            <Text style={[styles.number, { color: target ? colors.heart : colors.textSecondary }]}>
              {beat + 1}
            </Text>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    height: controls.tapMarkStrong + controls.beatCountHeight,
    flexDirection: 'row',
    alignSelf: 'center',
  },
  line: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: LINE_Y - controls.rhythmBarStroke / 2,
    height: controls.rhythmBarStroke,
  },
  bar: {
    position: 'absolute',
    top: LINE_Y - controls.rhythmBarTickHeight / 2,
    width: controls.rhythmBarStroke,
    height: controls.rhythmBarTickHeight,
  },
  start: {
    left: 0,
  },
  end: {
    right: 0,
  },
  beat: {
    width: controls.tapMarkStep,
    alignItems: 'center',
  },
  mark: {
    width: controls.tapMarkStroke,
    borderRadius: controls.tapMarkStroke / 2,
  },
  number: {
    ...typography.chip,
    position: 'absolute',
    top: controls.tapMarkStrong,
    lineHeight: controls.beatCountHeight,
    flexShrink: 0,
  },
});
