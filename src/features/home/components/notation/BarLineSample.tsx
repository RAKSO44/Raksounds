import { StyleSheet, View } from 'react-native';

import { controls, useTheme } from '@/shared/theme';

/** Las barras de compás que se enseñan. */
export type BarLineKind = 'single' | 'double' | 'final';

/**
 * Un trozo de la línea rítmica con una barra de compás en medio (o al final,
 * la barra final), con el mismo trazo que la `ScoreLine`.
 */
export function BarLineSample({ kind }: { kind: BarLineKind }) {
  const { colors } = useTheme();
  const ink = { backgroundColor: colors.textPrimary };

  return (
    <View style={styles.sample}>
      <View style={[styles.line, ink]} />
      {/* La barra final cierra la línea; las demás van en medio, entre dos compases. */}
      <View style={[styles.bars, kind === 'final' ? styles.atEnd : styles.atCenter]}>
        <View style={[styles.bar, ink]} />
        {kind === 'double' && <View style={[styles.bar, ink]} />}
        {kind === 'final' && <View style={[styles.bar, styles.thick, ink]} />}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  sample: {
    width: controls.barLineSampleWidth,
    height: controls.rhythmBarTickHeight,
  },
  line: {
    position: 'absolute',
    top: (controls.rhythmBarTickHeight - controls.rhythmBarStroke) / 2,
    left: 0,
    right: 0,
    height: controls.rhythmBarStroke,
  },
  bars: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    flexDirection: 'row',
    gap: controls.finalBarGap,
  },
  atCenter: {
    left: 0,
    right: 0,
    justifyContent: 'center',
  },
  atEnd: {
    right: 0,
  },
  bar: {
    width: controls.rhythmBarStroke,
    height: controls.rhythmBarTickHeight,
  },
  thick: {
    width: controls.finalBarThick,
  },
});
