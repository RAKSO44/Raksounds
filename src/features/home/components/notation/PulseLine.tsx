import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { barUnitsOf, beatStrength, BeatStrength, beatUnitsOf, Meter } from '@/domain/rhythm';
import { controls, useTheme } from '@/shared/theme';

import { Playhead } from '../../hooks/useBarPlayback';
import { BarBraces } from './BarBraces';
import { BeatCount } from './BeatCount';
import { lineLayout, playheadStops } from './lineLayout';
import { PlayheadLine } from './PlayheadLine';

interface PulseLineProps {
  meter: Meter;
  /** Cuántos compases dibuja. */
  bars: number;
  /** Mientras suenan los pulsos, la línea roja pasa por cada marca en su golpe. */
  playhead?: Playhead | null;
  /** Una llave "un compás" bajo cada compás. Sin ellas, su sitio queda libre. */
  braces?: boolean;
  /** Las llaves numeran los compases en vez de decir "un compás". */
  numbered?: boolean;
  /** La cuenta bajo los pulsos. */
  count?: boolean;
  /** El pulso cuyo número falta en la cuenta (ver `BeatCount`). */
  hiddenBeat?: number;
  /** Todas las marcas iguales: cuál es el fuerte solo se oye. */
  flat?: boolean;
  /** Para el lector de pantalla, si lo de siempre delataría una respuesta. */
  label?: string;
}

const HEIGHT: Record<BeatStrength, number> = {
  strong: controls.pulseMarkStrong,
  semiStrong: controls.pulseMarkSemiStrong,
  weak: controls.pulseMarkWeak,
};
const LINE_Y = controls.pulseMarkStrong / 2 + controls.scoreLinePadding;
const LINE_HEIGHT = 2 * LINE_Y;

/**
 * Los pulsos de un compás, sin figuras: una marca roja por pulso sobre la
 * línea (la del fuerte, más alta), las barras que separan los compases y
 * una llave "un compás" bajo cada uno. Sin figuras a propósito: dentro de un
 * 4/4 no van solo cuatro negras, van cuatro PULSOS de negra.
 */
export function PulseLine({
  meter,
  bars,
  playhead = null,
  braces = true,
  numbered = false,
  count = false,
  hiddenBeat,
  flat = false,
  label,
}: PulseLineProps) {
  const { colors } = useTheme();
  const [width, setWidth] = useState(0);
  const capacity = bars * barUnitsOf(meter);
  const layout = lineLayout(width, capacity, barUnitsOf(meter));
  const beatUnits = beatUnitsOf(meter);
  const ink = { backgroundColor: colors.textPrimary };

  return (
    <View
      style={[styles.root, count && styles.withCount]}
      onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
      accessible
      accessibilityLabel={
        label ?? `${bars} compases de ${meter.beats} ${meter.beats === 1 ? 'pulso' : 'pulsos'}`
      }
    >
      {width > 0 && (
        <>
          <View style={styles.lineArea}>
            <View style={[styles.line, ink]} />
            <View style={[styles.bar, styles.start, ink]} />
            {layout.barLines.map((x) => (
              <View key={x} style={[styles.bar, { left: x - controls.rhythmBarStroke / 2 }, ink]} />
            ))}
            <View style={[styles.bar, styles.end, ink]} />
            {Array.from({ length: bars * meter.beats }, (_, beat) => {
              const height = HEIGHT[flat ? 'weak' : beatStrength(meter, beat)];
              return (
                <View
                  key={beat}
                  style={[
                    styles.mark,
                    {
                      left: layout.xOf(beat * beatUnits) - controls.pulseMarkStroke / 2,
                      top: LINE_Y - height / 2,
                      height,
                      backgroundColor: colors.heart,
                    },
                  ]}
                />
              );
            })}
          </View>
          {count && (
            <BeatCount
              meter={meter}
              capacity={capacity}
              width={width}
              xOf={layout.xOf}
              hiddenBeat={hiddenBeat}
              flat={flat}
            />
          )}
          {braces && <BarBraces bars={layout.bars} width={width} numbered={numbered} />}
          {playhead !== null && (
            <PlayheadLine
              playhead={playhead}
              width={width}
              height={LINE_HEIGHT}
              stops={playheadStops(
                layout,
                capacity,
                beatUnits,
                width - controls.durationCursorWidth / 2,
              )}
            />
          )}
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    minHeight: LINE_HEIGHT + controls.barBracesHeight,
  },
  withCount: {
    minHeight: LINE_HEIGHT + controls.beatCountHeight + controls.barBracesHeight,
  },
  lineArea: {
    height: LINE_HEIGHT,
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
  mark: {
    position: 'absolute',
    width: controls.pulseMarkStroke,
    borderRadius: controls.pulseMarkStroke / 2,
  },
});
