import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { barUnitsOf, beatStrength, BeatStrength, beatUnitsOf, Meter } from '@/domain/rhythm';
import { controls, useTheme } from '@/shared/theme';

import { Playhead } from '../../hooks/useBarPlayback';
import { BarBraces } from './BarBraces';
import { BeatCount } from './BeatCount';
import { lineLayout, playheadStops } from './lineLayout';
import { PlayheadLine } from './PlayheadLine';
import { TimeSignature, TIME_SIGNATURE_BELOW, TIME_SIGNATURE_WIDTH } from './TimeSignature';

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
  /** Su indicador de compás al principio. */
  showTimeSignature?: boolean;
  /** Para el lector de pantalla, si lo de siempre delataría una respuesta. */
  label?: string;
}

const HEIGHT: Record<BeatStrength, number> = {
  strong: controls.pulseMarkStrong,
  semiStrong: controls.pulseMarkSemiStrong,
  weak: controls.pulseMarkWeak,
};
const LINE_Y = controls.pulseMarkStrong / 2 + controls.scoreLinePadding;
/** Con el indicador, la línea baja lo justo para que quepa su número de arriba. */
const LINE_Y_WITH_METER = Math.max(LINE_Y, TIME_SIGNATURE_BELOW + controls.scoreLinePadding);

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
  showTimeSignature = false,
  label,
}: PulseLineProps) {
  const { colors } = useTheme();
  const [width, setWidth] = useState(0);
  const capacity = bars * barUnitsOf(meter);
  // Los pulsos empiezan después del indicador de compás.
  const left = showTimeSignature ? TIME_SIGNATURE_WIDTH : 0;
  const contentWidth = width - left;
  const lineY = showTimeSignature ? LINE_Y_WITH_METER : LINE_Y;
  const lineHeight = 2 * lineY;
  const barTop = lineY - controls.rhythmBarTickHeight / 2;
  const layout = lineLayout(contentWidth, capacity, barUnitsOf(meter));
  const beatUnits = beatUnitsOf(meter);
  const ink = { backgroundColor: colors.textPrimary };

  return (
    <View
      style={{
        minHeight: lineHeight + (count ? controls.beatCountHeight : 0) + controls.barBracesHeight,
      }}
      onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
      accessible
      accessibilityLabel={
        label ?? `${bars} compases de ${meter.beats} ${meter.beats === 1 ? 'pulso' : 'pulsos'}`
      }
    >
      {width > 0 && (
        <>
          <View style={{ height: lineHeight }}>
            <View style={[styles.line, { top: lineY - controls.rhythmBarStroke / 2 }, ink]} />
            <View style={[styles.bar, styles.start, { top: barTop }, ink]} />
            {layout.barLines.map((x) => (
              <View
                key={x}
                style={[
                  styles.bar,
                  { left: left + x - controls.rhythmBarStroke / 2, top: barTop },
                  ink,
                ]}
              />
            ))}
            <View style={[styles.bar, styles.end, { top: barTop }, ink]} />
            {showTimeSignature && (
              <View style={styles.signature}>
                <TimeSignature meter={meter} lineY={lineY} />
              </View>
            )}
            {Array.from({ length: bars * meter.beats }, (_, beat) => {
              const height = HEIGHT[flat ? 'weak' : beatStrength(meter, beat)];
              return (
                <View
                  key={beat}
                  style={[
                    styles.mark,
                    {
                      left: left + layout.xOf(beat * beatUnits) - controls.pulseMarkStroke / 2,
                      top: lineY - height / 2,
                      height,
                      backgroundColor: colors.heart,
                    },
                  ]}
                />
              );
            })}
          </View>
          <View style={{ marginLeft: left }}>
            {count && (
              <BeatCount
                meter={meter}
                capacity={capacity}
                width={contentWidth}
                xOf={layout.xOf}
                hiddenBeat={hiddenBeat}
                flat={flat}
              />
            )}
            {braces && <BarBraces bars={layout.bars} width={contentWidth} numbered={numbered} />}
          </View>
          {playhead !== null && (
            <View pointerEvents="none" style={[styles.playhead, { left }]}>
              <PlayheadLine
                playhead={playhead}
                width={contentWidth}
                height={lineHeight}
                stops={playheadStops(
                  layout,
                  capacity,
                  beatUnits,
                  contentWidth - controls.durationCursorWidth / 2,
                )}
              />
            </View>
          )}
        </>
      )}
    </View>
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
  playhead: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
  },
  mark: {
    position: 'absolute',
    width: controls.pulseMarkStroke,
    borderRadius: controls.pulseMarkStroke / 2,
  },
});
