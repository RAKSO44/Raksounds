import { StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { patternSlots, patternSounds, TapPattern } from '@/domain/lessons';
import {
  beatUnitsOf,
  isTied,
  itemStarts,
  itemUnits,
  meterReading,
  sounds,
  TIE_BELOW,
  TIE_DROP,
  TIE_INSET,
  tiePath,
  writtenGroups,
  writtenItem,
} from '@/domain/rhythm';
import { controls, typography, useTheme } from '@/shared/theme';

import { FIGURE_FRAME, FramedItemGlyph } from '../notation/FigureGlyph';
import { TimeSignature, TIME_SIGNATURE_WIDTH } from '../notation/TimeSignature';

interface PatternCounterProps {
  pattern: TapPattern;
  /** Cuántos golpes sonaron desde que arrancó el pulso. */
  heard: number;
}

const SPACE = controls.figureSpaceRow;
const LINE_Y = FIGURE_FRAME.above * SPACE;
const GLYPH_HEIGHT = LINE_Y + FIGURE_FRAME.below * SPACE;
/** Con ligaduras, la cuenta baja para dejarles sitio. */
const TIE_ROOM = (TIE_BELOW - FIGURE_FRAME.below) * SPACE;

/**
 * El compás que hay que tocar, que se repite: su indicador, lo escrito, cada cosa sobre el
 * sitio en que empieza, y la cuenta debajo: un número por pulso y, si el ritmo
 * lleva corcheas, un punto en su mitad. Con `follow`, el pulso que suena se
 * enciende: en rojo donde se toca y en azul donde no (un silencio, o una nota
 * que sigue durando). Sin él solo se lee, y hay que llevar la cuenta. Cambia
 * solo de color.
 */
export function PatternCounter({ pattern, heard }: PatternCounterProps) {
  const { colors } = useTheme();
  const { meter, written, follow } = pattern;
  const now = !follow || heard === 0 ? -1 : (heard - 1) % meter.beats;
  const ink = { backgroundColor: colors.textPrimary };
  const items = written.map(writtenItem);
  const beatUnits = beatUnitsOf(meter);
  const slots = patternSlots(pattern);
  const step = slots === 1 ? controls.tapMarkStep : controls.tapHalfStep;
  const starts = itemStarts(items).map((units) => units / beatUnits);
  const tapped = patternSounds(pattern);
  const soundStarts = sounds(items).map(({ start }) => start / beatUnits);
  const left = (beat: number) => TIME_SIGNATURE_WIDTH + beat * slots * step;
  // Mientras suena un pulso: en rojo lo que se toca en él, en azul lo que sigue.
  const inkOf = (index: number) => {
    const start = starts[index];
    if (now < 0 || start >= now + 1 || start + itemUnits(items[index]) / beatUnits <= now)
      return colors.textPrimary;
    return start >= now && soundStarts.includes(start) ? colors.heart : colors.secondary;
  };
  const tied = items.some((_, index) => isTied(items, index));
  const room = tied ? TIE_ROOM : 0;
  // Todas las cabezas a la misma distancia del borde de su pulso.
  const centerX = (index: number) => left(starts[index]) + controls.tapMarkStep / 2;
  return (
    <View
      style={[
        styles.root,
        {
          width: left(0) + tapped.length * step + controls.tapMarkStep - step,
          height: GLYPH_HEIGHT + room + controls.beatCountHeight,
        },
      ]}
      accessible
      accessibilityLabel={`El ritmo, en ${meterReading(meter)}: ${writtenGroups(written).join(', ')}`}
    >
      <View style={[styles.line, ink]} />
      <View style={[styles.bar, styles.start, ink]} />
      <View style={[styles.bar, styles.end, ink]} />
      <View style={styles.signature}>
        <TimeSignature meter={meter} lineY={LINE_Y} />
      </View>
      {items.map((item, index) => (
        <View key={index} style={[styles.beat, { left: left(starts[index]) }]}>
          <FramedItemGlyph look={item} space={SPACE} color={inkOf(index)} ledger={false} />
        </View>
      ))}
      {tied && (
        <Svg pointerEvents="none" style={styles.ties} width="100%" height={GLYPH_HEIGHT + room}>
          {items.map((_, index) => {
            if (!isTied(items, index)) return null;
            const from = centerX(index) / SPACE + TIE_INSET;
            const length = centerX(index + 1) / SPACE - TIE_INSET - from;
            return (
              <Path
                key={index}
                // `tiePath` mide en espacios: se escala a píxeles.
                transform={`scale(${SPACE})`}
                d={tiePath(from, LINE_Y / SPACE + TIE_DROP, length)}
                fill={colors.prolongation}
              />
            );
          })}
        </Svg>
      )}
      {tapped.map((taps, slot) => (
        <Text
          key={slot}
          style={[
            styles.number,
            {
              top: GLYPH_HEIGHT + room,
              left: left(slot / slots),
              color:
                slot !== now * slots
                  ? colors.textSecondary
                  : taps
                    ? colors.heart
                    : colors.secondary,
            },
          ]}
        >
          {slot % slots === 0 ? slot / slots + 1 : '·'}
        </Text>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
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
  signature: {
    position: 'absolute',
    top: 0,
    left: 0,
    bottom: 0,
    width: TIME_SIGNATURE_WIDTH,
  },
  beat: {
    position: 'absolute',
    top: 0,
    width: controls.tapMarkStep,
    alignItems: 'center',
  },
  ties: {
    position: 'absolute',
    top: 0,
    left: 0,
  },
  number: {
    ...typography.chip,
    position: 'absolute',
    width: controls.tapMarkStep,
    textAlign: 'center',
    lineHeight: controls.beatCountHeight,
    flexShrink: 0,
  },
});
