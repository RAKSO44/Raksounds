import { barItems, figureSpans, lockedBar } from '../rhythmBar';
import {
  isRestId,
  sounds,
  writtenFigure,
  writtenGroups,
  WrittenId,
  writtenIdOf,
  writtenItem,
  writtenName,
  writtenUnits,
} from '../rhythmItem';

describe('lo escrito en una palabra', () => {
  it.each([
    ['quarter', 'quarter', 4, 'negra'],
    ['quarter.', 'quarter', 6, 'negra con puntillo'],
    ['half~', 'half', 8, 'blanca'],
    ['half.~', 'half', 12, 'blanca con puntillo'],
    ['rest:quarter', 'quarter', 4, 'silencio de negra'],
    ['rest:half.', 'half', 12, 'silencio de blanca con puntillo'],
  ] as const)('%s: su figura, lo que dura y su nombre', (id, figure, units, name) => {
    expect(writtenFigure(id)).toBe(figure);
    expect(writtenUnits(id)).toBe(units);
    expect(writtenName(id)).toBe(name);
    expect(writtenIdOf(writtenItem(id))).toBe(id);
    expect(isRestId(id)).toBe(id.startsWith('rest:'));
  });

  it('las ligadas se nombran juntas; sin una nota después, la ligadura no cuenta', () => {
    expect(writtenGroups(['half~', 'quarter', 'quarter'])).toEqual([
      'blanca ligada a negra',
      'negra',
    ]);
    expect(writtenGroups(['quarter~', 'rest:quarter'])).toEqual(['negra', 'silencio de negra']);
  });

  it('una barra que ya trae puntillos y ligaduras los conserva', () => {
    const written: WrittenId[] = ['quarter.', 'eighth', 'quarter~', 'quarter'];
    const bar = lockedBar(16, written);
    expect(barItems(bar).map(writtenIdOf)).toEqual(written);
    expect(figureSpans(bar).map(({ start }) => start)).toEqual([0, 6, 8, 12]);
    expect(sounds(barItems(bar)).map(({ units }) => units)).toEqual([6, 2, 8]);
  });
});
