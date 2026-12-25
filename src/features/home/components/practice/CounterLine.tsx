import { StyleSheet, View } from 'react-native';

import { Meter } from '@/domain/rhythm';
import { controls, useTheme } from '@/shared/theme';

import { TimeSignature, TIME_SIGNATURE_WIDTH } from '../notation/TimeSignature';

interface CounterLineProps {
  /** Altura de la línea dentro del contador. */
  lineY: number;
  /** El compás que se escribe al principio, o `null` si no se escribe. */
  signature: Meter | null;
}

/** La línea de un contador, entre dos barras: el fondo de `BarCounter` y `PatternCounter`. */
export function CounterLine({ lineY, signature }: CounterLineProps) {
  const { colors } = useTheme();
  const ink = { backgroundColor: colors.textPrimary };
  const barTop = { top: lineY - controls.rhythmBarTickHeight / 2 };
  return (
    <>
      <View style={[styles.line, { top: lineY - controls.rhythmBarStroke / 2 }, ink]} />
      <View style={[styles.bar, styles.start, barTop, ink]} />
      <View style={[styles.bar, styles.end, barTop, ink]} />
      {signature !== null && (
        <View style={styles.signature}>
          <TimeSignature meter={signature} lineY={lineY} />
        </View>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  line: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: controls.rhythmBarStroke,
  },
  bar: {
    position: 'absolute',
    width: controls.rhythmBarStroke,
    height: controls.rhythmBarTickHeight,
  },
  start: {
    left: 0,
  },
  end: {
    right: 0,
  },
  signature: {
    position: 'absolute',
    top: 0,
    left: 0,
    bottom: 0,
    width: TIME_SIGNATURE_WIDTH,
  },
});
