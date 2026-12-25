import { controls } from '@/shared/theme';

const SPACE = controls.scoreLineSpace;

/** Dónde cae cada cosa a lo ancho de una línea rítmica (en píxeles, desde su inicio). */
export interface LineLayout {
  /** Dónde va lo que empieza en `units` (la cabeza de su nota). */
  xOf: (units: number) => number;
  /**
   * Dónde empieza el LUGAR de lo que empieza en `units`: un poco antes de su
   * cabeza, o la barra si abre el compás. Lo que dura de `a` a `b` ocupa de
   * `edgeOf(a)` a `edgeOf(b)` (zonas táctiles, barra de duración).
   */
  edgeOf: (units: number) => number;
  /** Las barras de compás de dentro (sin los topes de los extremos). */
  barLines: readonly number[];
  /** Cada compás, de barra a barra. */
  bars: readonly { from: number; to: number }[];
}

/**
 * Sin compás, la línea es una regla: cada figura ocupa a lo ancho lo que
 * dura y su cabeza va un poco después de donde empieza (Módulos 3, 5 y 6,
 * cuya barra de duración depende de esta escala).
 *
 * Con compás, se espacia como una partitura (y como MuseScore): cada compás
 * mide lo mismo, lo escrito arranca con aire tras la barra y se reparte
 * según su duración hasta la barra siguiente. Así lo de un compás no queda
 * pegado a su barra ni amontonado al principio.
 */
export function lineLayout(width: number, capacity: number, barUnits?: number): LineLayout {
  if (barUnits === undefined) {
    const unit = width / capacity;
    return {
      xOf: (units) => units * unit + controls.scoreLineHeadInset * SPACE,
      edgeOf: (units) => units * unit,
      barLines: [],
      bars: [{ from: 0, to: width }],
    };
  }

  const count = Math.max(1, Math.ceil(capacity / barUnits));
  const barWidth = width / count;
  const lead = controls.scoreLineBarLead * SPACE;
  const bars = Array.from({ length: count }, (_, bar) => ({
    from: bar * barWidth,
    to: (bar + 1) * barWidth,
  }));
  const xOf = (units: number) => {
    const bar = Math.min(count - 1, Math.floor(units / barUnits));
    const within = (units - bar * barUnits) / barUnits;
    return bar * barWidth + lead + within * (barWidth - lead);
  };
  return {
    xOf,
    edgeOf: (units) => {
      if (units >= count * barUnits) return width;
      if (units % barUnits === 0) return (units / barUnits) * barWidth;
      return xOf(units) - controls.scoreLineHeadInset * SPACE;
    },
    barLines: bars.slice(1).map(({ from }) => from),
    bars,
  };
}

/**
 * Por dónde pasa la línea roja mientras suena: en cada pulso está sobre la
 * nota de ese pulso y, entre dos, avanza recto. Al cambiar de compás cruza
 * el aire de la barra en lo que dura el último pulso, en vez de saltar.
 * `at` va de 0 (empieza a sonar) a 1 (termina).
 */
export function playheadStops(
  layout: LineLayout,
  capacity: number,
  beatUnits: number,
  end: number,
): { at: readonly number[]; x: readonly number[] } {
  const beats = Math.ceil(capacity / beatUnits);
  const at = Array.from({ length: beats }, (_, beat) => (beat * beatUnits) / capacity);
  const x = at.map((_, beat) => layout.xOf(beat * beatUnits));
  return { at: [...at, 1], x: [...x, end] };
}
