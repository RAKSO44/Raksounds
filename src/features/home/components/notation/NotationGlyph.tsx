import { StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { Notation } from '@/domain/lessons';
import {
  beamedGlyph,
  figureById,
  isRestId,
  isTied,
  TIE_BELOW,
  TIE_DROP,
  TIE_INSET,
  tiePath,
  WrittenId,
  writtenGroups,
  writtenItem,
} from '@/domain/rhythm';
import { spacing } from '@/shared/theme';

import { FIGURE_FRAME, GlyphSvg, itemGlyphOf, REST_FRAME } from './FigureGlyph';

/** El dibujo de una figura o de su silencio (con su línea corta: aquí no hay otra). */
const glyphOf = (id: WrittenId) => itemGlyphOf(writtenItem(id), true);

interface NotationGlyphProps {
  notation: Notation;
  /** Píxeles por espacio de pentagrama. */
  space: number;
  color: string;
  /**
   * Cada figura en el marco común (por defecto), para que varias, en una fila
   * o en botones vecinos, apoyen la cabeza a la misma altura. Sin marco, la
   * fila mide justo lo que ocupan SUS figuras y queda centrada en su caja (el
   * marco común guarda sitio para la plica más alta y los corchetes de la
   * semicorchea, y una fila de negras se veía caída). Va sin marco donde nada
   * se alinea con ella: la ficha grande y las opciones apiladas.
   */
  framed?: boolean;
}

/** Figuras y silencios escritos: sueltos en fila, o figuras unidas por barras. */
export function NotationGlyph({ notation, space, color, framed = true }: NotationGlyphProps) {
  if (notation.kind === 'beamed') {
    const glyph = beamedGlyph(figureById(notation.figure), notation.count);
    return (
      <View style={opticalShift((glyph.width / 2 - glyph.ink.x) * space)}>
        <GlyphSvg glyph={glyph} space={space} color={color} />
      </View>
    );
  }
  if (!framed && notation.figures.length === 1) {
    const glyph = glyphOf(notation.figures[0]);
    return (
      <View style={opticalShift((glyph.width / 2 - glyph.ink.x) * space)}>
        <GlyphSvg glyph={glyph} space={space} color={color} />
      </View>
    );
  }
  const common = notation.figures.every(isRestId) ? REST_FRAME : FIGURE_FRAME;
  const frame = framed ? common : frameOf(notation.figures);
  // Cada figura mide lo que mide (así el espacio entre ellas es parejo) y
  // baja lo justo para que todas las cabezas queden en la misma línea. Con el
  // marco común la fila mide lo mismo con cualquier figura: las opciones
  // vecinas no saltan (y no se corrige el centro óptico: se alinean entre sí).
  return (
    <View
      style={[
        styles.row,
        { height: (frame.above + frame.below) * space },
        framed ? null : opticalShift(rowShift(notation.figures, space)),
      ]}
    >
      {notation.figures.map((figure, index) => (
        <View key={index} style={{ marginTop: (frame.above - glyphOf(figure).head.y) * space }}>
          <GlyphSvg glyph={glyphOf(figure)} space={space} color={color} />
        </View>
      ))}
      <Ties figures={notation.figures} space={space} color={color} lineY={frame.above} />
    </View>
  );
}

interface TiesProps {
  figures: readonly WrittenId[];
  space: number;
  color: string;
  /** La línea de las cabezas, en espacios desde arriba. */
  lineY: number;
}

/** Las ligaduras de una fila: de una cabeza a la siguiente, por debajo. */
function Ties({ figures, space, color, lineY }: TiesProps) {
  const items = figures.map(writtenItem);
  if (!items.some((_, index) => isTied(items, index))) return null;
  const lefts = rowLefts(figures, space);
  const headX = (index: number) => lefts[index] / space + glyphOf(figures[index]).head.x;
  const width = lefts[lefts.length - 1] / space + glyphOf(figures[figures.length - 1]).width;
  const height = lineY + TIE_BELOW;
  return (
    <Svg
      pointerEvents="none"
      style={styles.ties}
      width={width * space}
      height={height * space}
      viewBox={`0 0 ${width} ${height}`}
    >
      {items.map((_, index) => {
        if (!isTied(items, index)) return null;
        const from = headX(index) + TIE_INSET;
        const length = headX(index + 1) - TIE_INSET - from;
        return <Path key={index} d={tiePath(from, lineY + TIE_DROP, length)} fill={color} />;
      })}
    </Svg>
  );
}

/** Dónde empieza cada figura de una fila, en píxeles. */
function rowLefts(figures: readonly WrittenId[], space: number): number[] {
  let left = 0;
  return figures.map((figure) => {
    const at = left;
    left += glyphOf(figure).width * space + spacing.md;
    return at;
  });
}

/**
 * Centro ÓPTICO en vez del de la caja (ver `FigureGlyph.ink`): se corre lo
 * que separa el centro de masa de la tinta del centro de la caja. Es una
 * traslación, así que el tamaño (y lo que lo rodea) no cambia.
 */
const opticalShift = (dx: number) => ({ transform: [{ translateX: dx }] });

/** Lo que hay que correr una fila (en píxeles) para centrarla por su tinta. */
function rowShift(figures: readonly WrittenId[], space: number): number {
  const lefts = rowLefts(figures, space);
  let area = 0;
  let moment = 0;
  figures.forEach((figure, index) => {
    const { ink } = glyphOf(figure);
    area += ink.area;
    moment += ink.area * (lefts[index] + ink.x * space);
  });
  const last = figures.length - 1;
  return (lefts[last] + glyphOf(figures[last]).width * space) / 2 - moment / area;
}

/** Lo que suben y bajan estas figuras (y sus ligaduras) respecto de la línea de sus cabezas. */
function frameOf(figures: readonly WrittenId[]): { above: number; below: number } {
  const glyphs = figures.map(glyphOf);
  const items = figures.map(writtenItem);
  const tied = items.some((_, index) => isTied(items, index));
  return {
    above: Math.max(...glyphs.map((glyph) => glyph.head.y)),
    below: Math.max(...glyphs.map((glyph) => glyph.height - glyph.head.y), tied ? TIE_BELOW : 0),
  };
}

/** Lo escrito en palabras, para el lector de pantalla. */
export function notationLabel(notation: Notation): string {
  if (notation.kind === 'beamed') {
    return `${notation.count} ${figureById(notation.figure).name.toLowerCase()}s unidas`;
  }
  return writtenGroups(notation.figures)
    .map((name) => name.charAt(0).toUpperCase() + name.slice(1))
    .join(', ');
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
  },
  ties: {
    position: 'absolute',
    top: 0,
    left: 0,
  },
});
