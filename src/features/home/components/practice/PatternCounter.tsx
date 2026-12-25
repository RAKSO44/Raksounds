import { StyleSheet, Text, View } from 'react-native';

import { TapPattern } from '@/domain/lessons';
import { isRestId, writtenItem, writtenName } from '@/domain/rhythm';
import { controls, typography, useTheme } from '@/shared/theme';

import { FIGURE_FRAME, FramedItemGlyph } from '../notation/FigureGlyph';

interface PatternCounterProps {
  pattern: TapPattern;
  /** Cuántos golpes sonaron desde que arrancó el pulso. */
  heard: number;
}

const SPACE = controls.figureSpaceRow;
const LINE_Y = FIGURE_FRAME.above * SPACE;
const GLYPH_HEIGHT = LINE_Y + FIGURE_FRAME.below * SPACE;

/**
 * El compás que hay que tocar, que se repite: una negra o un silencio por
 * pulso y la cuenta debajo. Con `follow`, lo que suena se enciende con el
 * golpe: en rojo las negras (se tocan) y en azul los silencios (se callan).
 * Sin él solo se lee, y hay que llevar la cuenta. Cambia solo de color.
 */
export function PatternCounter({ pattern, heard }: PatternCounterProps) {
  const { colors } = useTheme();
  const { meter, written, follow } = pattern;
  const now = !follow || heard === 0 ? -1 : (heard - 1) % meter.beats;
  const ink = { backgroundColor: colors.textPrimary };
  return (
    <View
      style={[styles.root, { width: meter.beats * controls.tapMarkStep }]}
      accessible
      accessibilityLabel={`El ritmo: ${written.map(writtenName).join(', ')}`}
    >
      <View style={[styles.line, ink]} />
      <View style={[styles.bar, styles.start, ink]} />
      <View style={[styles.bar, styles.end, ink]} />
      {written.map((id, beat) => {
        const lit = isRestId(id) ? colors.secondary : colors.heart;
        return (
          <View key={beat} style={styles.beat}>
            <FramedItemGlyph
              look={writtenItem(id)}
              space={SPACE}
              color={beat === now ? lit : colors.textPrimary}
              ledger={false}
            />
            <Text style={[styles.number, { color: beat === now ? lit : colors.textSecondary }]}>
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
    height: GLYPH_HEIGHT + controls.beatCountHeight,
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
  number: {
    ...typography.chip,
    lineHeight: controls.beatCountHeight,
    flexShrink: 0,
  },
});
