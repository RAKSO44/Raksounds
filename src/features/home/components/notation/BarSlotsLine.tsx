import { memo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { GestureDetector } from 'react-native-gesture-handler';

import {
  beatStrength,
  beatUnitsOf,
  BeatStrength,
  Meter,
  TIE_DROP,
  WrittenId,
  writtenItem,
} from '@/domain/rhythm';
import { controls, radii, useTheme } from '@/shared/theme';

import { Playhead } from '../../hooks/useBarPlayback';
import { useFigureGesture } from '../../hooks/useFigureGesture';
import { BeatCount } from './BeatCount';
import { FIGURE_FRAME, GlyphSvg, itemGlyphOf } from './FigureGlyph';
import { PlayheadLine } from './PlayheadLine';
import { TimeSignature, TIME_SIGNATURE_BELOW } from './TimeSignature';

const SPACE = controls.scoreLineSpace;
const PAD = controls.scoreLinePadding;
const LINE_Y = PAD + FIGURE_FRAME.above * SPACE;
const LINE_HEIGHT =
  LINE_Y +
  Math.max((FIGURE_FRAME.below + TIE_DROP) * SPACE, TIME_SIGNATURE_BELOW, LINE_Y / 2) +
  PAD;
const METER_WIDTH = controls.scoreLineMeterWidth * SPACE;

/** Dónde va la cabeza dentro del espacio de su figura (0 a 1). */
const FIGURE_AT = 0.36;

const MARK_HEIGHT: Record<BeatStrength, number> = {
  strong: controls.pulseMarkStrong,
  semiStrong: controls.pulseMarkSemiStrong,
  weak: controls.pulseMarkWeak,
};

/** Cómo se ve una barra: puesta, o ya corregida (bien, sobra, faltaba). */
export type BarLineLook = 'placed' | 'correct' | 'wrong' | 'missing';

interface BarSlotsLineProps {
  meter: Meter;
  /** Dónde empieza cada pulso o figura, en semicorcheas. */
  starts: readonly number[];
  /** Lo que dura la línea entera, en semicorcheas. */
  capacity: number;
  /** Las figuras, o `null` si son solo pulsos. */
  figures: readonly WrittenId[] | null;
  /** Las barras que se ven, por su sitio. */
  barLines: ReadonlyMap<number, BarLineLook>;
  showSignature: boolean;
  showCount: boolean;
  /** Las marcas dicen cuál es el pulso fuerte. */
  showStrength: boolean;
  playhead: Playhead | null;
  /** Tocar un sitio pone o quita su barra. Sin esto, ya se corrigió. */
  onToggle?: (at: number) => void;
}

/**
 * Una línea sin compases, donde se ponen las barras: entre cada pulso (o
 * figura) y el siguiente hay un sitio tocable, señalado con un punto.
 *
 * Todo va a la MISMA distancia, no según lo que dura: si las figuras largas
 * ocuparan más, las barras se pondrían midiendo a ojo en vez de sumando.
 */
export function BarSlotsLine({
  meter,
  starts,
  capacity,
  figures,
  barLines,
  showSignature,
  showCount,
  showStrength,
  playhead,
  onToggle,
}: BarSlotsLineProps) {
  const { colors } = useTheme();
  const [width, setWidth] = useState(0);
  const left = showSignature ? METER_WIDTH : 0;
  const contentWidth = Math.max(0, width - left);
  const step = contentWidth / starts.length;
  // Las figuras, algo a la izquierda: su corchete no debe tocar la barra que sigue.
  const headX = (index: number) => (index + (figures === null ? 0.5 : FIGURE_AT)) * step;
  const ink = { backgroundColor: colors.textPrimary };
  const lookColor: Record<BarLineLook, string> = {
    placed: colors.secondary,
    correct: colors.success,
    wrong: colors.danger,
    missing: colors.brand,
  };

  return (
    <View
      style={{ height: LINE_HEIGHT + (showCount ? controls.beatCountHeight : 0) }}
      onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
    >
      {width > 0 && (
        <>
          {showSignature && (
            <View style={[styles.signature, { width: METER_WIDTH }]}>
              <TimeSignature meter={meter} lineY={LINE_Y} />
            </View>
          )}
          <View style={[styles.content, { left, width: contentWidth }]}>
            <View style={[styles.line, ink]} />
            <View style={[styles.tick, styles.start, ink]} />
            <View style={[styles.tick, styles.end, ink]} />

            {starts.map((start, index) => {
              if (figures !== null) {
                const glyph = itemGlyphOf(writtenItem(figures[index]));
                return (
                  <View
                    key={start}
                    pointerEvents="none"
                    style={[
                      styles.item,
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
              }
              const height = MARK_HEIGHT[showStrength ? beatStrength(meter, index) : 'weak'];
              return (
                <View
                  key={start}
                  pointerEvents="none"
                  style={[
                    styles.mark,
                    {
                      left: headX(index) - controls.pulseMarkStroke / 2,
                      top: LINE_Y - height / 2,
                      height,
                      backgroundColor: colors.heart,
                    },
                  ]}
                />
              );
            })}

            {starts.slice(1).map((at, index) => {
              const look = barLines.get(at);
              return (
                <BarSlot
                  key={at}
                  at={at}
                  left={(index + 0.5) * step}
                  width={step}
                  number={index + 1}
                  color={look === undefined ? null : lookColor[look]}
                  onToggle={onToggle}
                />
              );
            })}

            {showCount && (
              <View style={styles.count}>
                <BeatCount
                  meter={meter}
                  capacity={capacity}
                  width={contentWidth}
                  xOf={(units) => headX(units / beatUnitsOf(meter))}
                />
              </View>
            )}

            {playhead !== null && (
              <PlayheadLine
                playhead={playhead}
                width={contentWidth}
                height={LINE_HEIGHT}
                stops={{
                  at: [...starts.map((start) => start / capacity), 1],
                  x: [
                    ...starts.map((_, index) => headX(index)),
                    contentWidth - controls.durationCursorWidth / 2,
                  ],
                }}
              />
            )}
          </View>
        </>
      )}
    </View>
  );
}

interface BarSlotProps {
  at: number;
  left: number;
  width: number;
  /** Tras qué pulso o figura va (desde 1), para el lector de pantalla. */
  number: number;
  /** El color de su barra, o `null` si no hay ninguna. */
  color: string | null;
  onToggle?: (at: number) => void;
}

/** Un sitio entre dos pulsos o figuras: todo su ancho, de arriba abajo, se toca. */
const BarSlot = memo(function BarSlot({ at, left, width, number, color, onToggle }: BarSlotProps) {
  const { colors } = useTheme();
  const toggle = () => onToggle?.(at);
  const { gesture, touchAction } = useFigureGesture({ onPress: toggle });
  const active = onToggle !== undefined;
  const look = (
    <View
      accessible
      accessibilityRole="button"
      accessibilityLabel={`Barra después del ${number}`}
      accessibilityState={{ selected: color !== null, disabled: !active }}
      onAccessibilityTap={active ? toggle : undefined}
      style={[styles.slot, { left, width }]}
    >
      {color !== null ? (
        <View style={[styles.placed, { backgroundColor: color }]} />
      ) : (
        active && <View style={[styles.dot, { backgroundColor: colors.secondary }]} />
      )}
    </View>
  );
  // Corregido, ya no se toca (ni vibra).
  if (!active) return look;
  return (
    <GestureDetector gesture={gesture} touchAction={touchAction}>
      {look}
    </GestureDetector>
  );
});

const PLACED_HEIGHT = controls.rhythmBarTickHeight + controls.pulseMarkSemiStrong;

const styles = StyleSheet.create({
  signature: {
    position: 'absolute',
    top: 0,
    left: 0,
    height: LINE_HEIGHT,
  },
  content: {
    position: 'absolute',
    top: 0,
    bottom: 0,
  },
  line: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: LINE_Y - controls.rhythmBarStroke / 2,
    height: controls.rhythmBarStroke,
  },
  tick: {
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
  item: {
    position: 'absolute',
  },
  mark: {
    position: 'absolute',
    width: controls.pulseMarkStroke,
    borderRadius: controls.pulseMarkStroke / 2,
  },
  slot: {
    position: 'absolute',
    top: 0,
    height: LINE_HEIGHT,
    alignItems: 'center',
  },
  placed: {
    position: 'absolute',
    top: LINE_Y - PLACED_HEIGHT / 2,
    width: controls.placedBarStroke,
    height: PLACED_HEIGHT,
    borderRadius: radii.pill,
  },
  dot: {
    position: 'absolute',
    top: LINE_Y - controls.barSlotSize / 2,
    width: controls.barSlotSize,
    height: controls.barSlotSize,
    borderRadius: radii.pill,
  },
  count: {
    position: 'absolute',
    top: LINE_HEIGHT,
    left: 0,
  },
});
