import { controls } from '@/shared/theme';

import { lineLayout, playheadStops } from '../lineLayout';

const LEAD = controls.scoreLineBarLead * controls.scoreLineSpace;

describe('lineLayout', () => {
  it('sin compás es una regla: cada cosa donde le toca por su duración', () => {
    const layout = lineLayout(320, 16);
    expect(layout.barLines).toEqual([]);
    expect(layout.xOf(8) - layout.xOf(0)).toBe(160);
  });

  it('con compás, cada compás mide lo mismo y lo escrito arranca con aire tras la barra', () => {
    // Dos compases de 4/4 (16 semicorcheas cada uno) en 320 px.
    const layout = lineLayout(320, 32, 16);
    expect(layout.barLines).toEqual([160]);
    expect(layout.bars).toEqual([
      { from: 0, to: 160 },
      { from: 160, to: 320 },
    ]);
    expect(layout.xOf(0)).toBe(LEAD);
    expect(layout.xOf(16)).toBe(160 + LEAD);
    // Las cuatro negras de un compás, a la misma distancia entre sí.
    const quarters = [0, 4, 8, 12].map(layout.xOf);
    const gaps = quarters.slice(1).map((x, i) => x - quarters[i]);
    expect(new Set(gaps).size).toBe(1);
    // La última negra deja su propio aire antes de la barra.
    expect(160 - quarters[3]).toBeCloseTo(gaps[0]);
  });

  it('el lugar de cada figura: desde la barra si abre el compás, si no un poco antes de su cabeza', () => {
    const ruler = lineLayout(320, 16);
    expect([0, 8, 16].map(ruler.edgeOf)).toEqual([0, 160, 320]);

    const layout = lineLayout(320, 32, 16);
    const inset = controls.scoreLineHeadInset * controls.scoreLineSpace;
    expect(layout.edgeOf(0)).toBe(0);
    expect(layout.edgeOf(16)).toBe(160);
    expect(layout.edgeOf(32)).toBe(320);
    expect(layout.edgeOf(4)).toBeCloseTo(layout.xOf(4) - inset);
    // Los lugares se suceden sin solaparse: cada uno empieza después del anterior.
    const edges = [0, 4, 8, 12, 16, 20].map(layout.edgeOf);
    edges.slice(1).forEach((edge, i) => expect(edge).toBeGreaterThan(edges[i]));
  });

  it('la línea roja pasa por cada pulso sobre su nota y termina al final', () => {
    const layout = lineLayout(320, 32, 16);
    const stops = playheadStops(layout, 32, 4, 318);
    expect(stops.at).toEqual([0, 0.125, 0.25, 0.375, 0.5, 0.625, 0.75, 0.875, 1]);
    expect(stops.x[0]).toBe(layout.xOf(0));
    expect(stops.x[4]).toBe(layout.xOf(16));
    expect(stops.x[8]).toBe(318);
  });
});
