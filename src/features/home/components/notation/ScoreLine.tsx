import { memo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { GestureDetector } from 'react-native-gesture-handler';
import Svg, { Path } from 'react-native-svg';

import {
  barUnitsOf,
  figureById,
  isTied,
  itemStarts,
  itemUnits,
  Meter,
  RhythmItem,
  TIE_DROP,
  tieDepth,
  tiePath,
} from '@/domain/rhythm';
import { controls, useTheme } from '@/shared/theme';

import { Playhead } from '../../hooks/useBarPlayback';
import { useFigureGesture } from '../../hooks/useFigureGesture';
import { BeatCount } from './BeatCount';
import { DurationBar } from './DurationBar';
import { FIGURE_FRAME, GlyphSvg, itemGlyphOf } from './FigureGlyph';
import { PlayheadLine } from './PlayheadLine';
import { TimeSignature, TIME_SIGNATURE_BELOW } from './TimeSignature';

const SPACE = controls.scoreLineSpace;
const PAD = controls.scoreLinePadding;
/** Bajo la línea cabe la ligadura más honda (y el silencio de redonda que cuelga). */
const BELOW = Math.max(FIGURE_FRAME.below, TIE_DROP + tieDepth(Infinity) + 0.3);
const LINE_Y = PAD + FIGURE_FRAME.above * SPACE;
const LINE_HEIGHT = LINE_Y + BELOW * SPACE + PAD;
/** Con la cifra indicadora, el denominador cuelga bajo la línea: la línea crece si hace falta. */
const LINE_HEIGHT_WITH_METER = Math.max(LINE_HEIGHT, LINE_Y + TIME_SIGNATURE_BELOW + PAD);
const METER_WIDTH = controls.scoreLineMeterWidth * SPACE;
/**
 * Una barra de compás va en el aire entre la última figura de un compás y
 * la primera del siguiente (que empieza `scoreLineHeadInset` después del
 * borde): a mitad de ese margen, no pegada a la figura anterior.
 */
const BAR_LINE_SHIFT = (controls.scoreLineHeadInset * SPACE) / 2;
/** La barra final necesita su propio aire a la derecha de lo escrito. */
const FINAL_BAR_SPACE =
  BAR_LINE_SHIFT + controls.rhythmBarStroke + controls.finalBarGap + controls.finalBarThick;
/** De la cabeza a donde nace o muere la ligadura, en espacios. */
const TIE_INSET = 0.45;

interface ScoreLineProps {
  items: readonly RhythmItem[];
  /** Lo que mide la línea, en semicorcheas: cada figura ocupa su parte del ancho. */
  capacity: number;
  /**
   * El compás (Módulo 4): una barra de compás al final de cada uno. Con
   * `showTimeSignature`, su cifra indicadora al principio; con `showCount`,
   * debajo, el número de cada pulso.
   */
  meter?: Meter;
  showTimeSignature?: boolean;
  showCount?: boolean;
  /** Termina con la barra final (fina + gruesa) en vez del tope simple. */
  finalBar?: boolean;
  /** Debajo, la barra de duración: cuánto dura cada sonido y qué lo prolonga. */
  showDuration?: boolean;
  /** Mientras suena, la línea roja la recorre (si es de esta línea). */
  playhead?: Playhead | null;
  /** Tocar una figura (p. ej. para volverla silencio). Sin esto, solo se mira. */
  onPressItem?: (index: number) => void;
  /** Lo que se toca, para el lector de pantalla ("Negra. Toca para…"). */
  itemHint?: string;
  testID?: string;
}

/**
 * Una línea rítmica: la línea con sus topes y, encima, lo escrito (notas,
 * silencios, puntillos, ligaduras), cada cosa donde le toca según su
 * duración. Con un compás, además sus barras, su cifra indicadora y la
 * cuenta de los pulsos. Es la partitura mínima de los Módulos 4 a 6: se arma con cualquier
 * secuencia, nada está dibujado a mano. Lo que prolonga un sonido (puntillo,
 * ligadura) va en rojo.
 */
export function ScoreLine({
  items,
  capacity,
  meter,
  showTimeSignature = false,
  showCount = false,
  finalBar = false,
  showDuration = false,
  playhead = null,
  onPressItem,
  itemHint,
  testID,
}: ScoreLineProps) {
  const { colors } = useTheme();
  const [width, setWidth] = useState(0);
  const starts = itemStarts(items);
  const withSignature = meter !== undefined && showTimeSignature;
  const withCount = meter !== undefined && showCount;
  // Lo escrito empieza después de la cifra indicadora.
  const left = withSignature ? METER_WIDTH : 0;
  const contentWidth = width - left - (finalBar ? FINAL_BAR_SPACE : 0);
  const unit = contentWidth / capacity;
  const headX = (index: number) =>
    left + starts[index] * unit + controls.scoreLineHeadInset * SPACE;
  const lineHeight = withSignature ? LINE_HEIGHT_WITH_METER : LINE_HEIGHT;
  const countTop = lineHeight;
  const durationTop =
    lineHeight + (withCount ? controls.beatCountHeight : 0) + controls.durationBarGap;
  const totalHeight =
    lineHeight +
    (withCount ? controls.beatCountHeight : 0) +
    (showDuration ? controls.durationBarGap + controls.durationBarHeight : 0);
  const barLines =
    meter === undefined
      ? []
      : Array.from(
          { length: Math.max(0, Math.ceil(capacity / barUnitsOf(meter)) - 1) },
          (_, index) => left + (index + 1) * barUnitsOf(meter) * unit + BAR_LINE_SHIFT,
        );

  return (
    <View
      testID={testID}
      style={{ height: totalHeight }}
      onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
    >
      {width > 0 && (
        <>
          <View style={[styles.line, { top: LINE_Y, backgroundColor: colors.textPrimary }]} />
          <View style={[styles.tick, styles.start, { backgroundColor: colors.textPrimary }]} />
          {barLines.map((x) => (
            <View
              key={x}
              style={[
                styles.tick,
                { left: x - controls.rhythmBarStroke / 2, backgroundColor: colors.textPrimary },
              ]}
            />
          ))}
          {finalBar ? (
            <>
              <View
                style={[
                  styles.tick,
                  {
                    right: controls.finalBarThick + controls.finalBarGap,
                    backgroundColor: colors.textPrimary,
                  },
                ]}
              />
              <View
                style={[
                  styles.tick,
                  styles.end,
                  { width: controls.finalBarThick, backgroundColor: colors.textPrimary },
                ]}
              />
            </>
          ) : (
            <View style={[styles.tick, styles.end, { backgroundColor: colors.textPrimary }]} />
          )}
          {withSignature && (
            <View style={[styles.signature, { width: METER_WIDTH }]}>
              <TimeSignature meter={meter} lineY={LINE_Y} />
            </View>
          )}

          {items.map((item, index) => {
            const glyph = itemGlyphOf(item);
            return (
              <View
                key={index}
                pointerEvents="none"
                style={[
                  styles.glyph,
                  {
                    left: headX(index) - glyph.head.x * SPACE,
                    top: LINE_Y - glyph.head.y * SPACE,
                  },
                ]}
              >
                <GlyphSvg
                  glyph={glyph}
                  space={SPACE}
                  color={colors.textPrimary}
                  markColor={colors.prolongation}
                />
              </View>
            );
          })}

          <Svg
            pointerEvents="none"
            style={styles.overlay}
            width={width}
            height={lineHeight}
            viewBox={`0 0 ${width / SPACE} ${lineHeight / SPACE}`}
          >
            {items.map((_, index) => {
              if (!isTied(items, index)) return null;
              const from = headX(index) / SPACE + TIE_INSET;
              const to = headX(index + 1) / SPACE - TIE_INSET;
              return (
                <Path
                  key={index}
                  d={tiePath(from, LINE_Y / SPACE + TIE_DROP, to - from)}
                  fill={colors.prolongation}
                />
              );
            })}
          </Svg>

          {onPressItem !== undefined &&
            items.map((item, index) => (
              <ItemTouch
                key={index}
                index={index}
                left={left + starts[index] * unit}
                height={lineHeight}
                width={itemUnits(item) * unit}
                label={itemLabel(item, itemHint)}
                onPress={onPressItem}
              />
            ))}

          {withCount && (
            <View style={[styles.count, { top: countTop, left }]}>
              <BeatCount
                meter={meter}
                capacity={capacity}
                width={contentWidth}
                firstX={controls.scoreLineHeadInset * SPACE}
              />
            </View>
          )}

          {showDuration && (
            <View style={[styles.duration, { top: durationTop, left }]}>
              <DurationBar items={items} capacity={capacity} width={contentWidth} />
            </View>
          )}

          {playhead !== null && (
            <View pointerEvents="none" style={[styles.playhead, { left }]}>
              <PlayheadLine playhead={playhead} width={contentWidth} height={totalHeight} />
            </View>
          )}
        </>
      )}
    </View>
  );
}

/** "Silencio de negra. Toca para…" / "Blanca con puntillo". */
function itemLabel(item: RhythmItem, hint: string | undefined): string {
  const name = figureById(item.figure).name;
  const written = `${item.rest ? `Silencio de ${name.toLowerCase()}` : name}${item.dotted ? ' con puntillo' : ''}`;
  return hint === undefined ? written : `${written}. ${hint}`;
}

interface ItemTouchProps {
  index: number;
  left: number;
  width: number;
  height: number;
  label: string;
  onPress: (index: number) => void;
}

/** La zona tocable de una figura: todo el ancho que ocupa, de arriba abajo. */
const ItemTouch = memo(function ItemTouch({
  index,
  left,
  width,
  height,
  label,
  onPress,
}: ItemTouchProps) {
  const { gesture } = useFigureGesture({ onPress: () => onPress(index) });
  return (
    <GestureDetector gesture={gesture}>
      <View
        accessible
        accessibilityRole="button"
        accessibilityLabel={label}
        onAccessibilityTap={() => onPress(index)}
        style={[styles.touch, { left, width, height }]}
      />
    </GestureDetector>
  );
});

const TICK_TOP = LINE_Y - controls.rhythmBarTickHeight / 2;

const styles = StyleSheet.create({
  line: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: controls.rhythmBarStroke,
    marginTop: -controls.rhythmBarStroke / 2,
  },
  tick: {
    position: 'absolute',
    top: TICK_TOP,
    width: controls.rhythmBarStroke,
    height: controls.rhythmBarTickHeight,
  },
  start: {
    left: 0,
  },
  end: {
    right: 0,
  },
  glyph: {
    position: 'absolute',
  },
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
  },
  touch: {
    position: 'absolute',
    top: 0,
  },
  signature: {
    position: 'absolute',
    top: 0,
    left: 0,
    bottom: 0,
  },
  count: {
    position: 'absolute',
    right: 0,
  },
  duration: {
    position: 'absolute',
    right: 0,
  },
  playhead: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
  },
});
