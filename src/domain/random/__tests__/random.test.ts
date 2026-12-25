import { pickOne, randomInt, seededRandom, shuffle, shuffleUnordered } from '../random';

describe('azar reproducible', () => {
  it('la misma semilla da la misma secuencia y otra semilla, otra', () => {
    const take = (seed: number) => Array.from({ length: 5 }, seededRandom(seed));
    expect(take(7)).toEqual(take(7));
    expect(take(7)).not.toEqual(take(8));
  });

  it('randomInt incluye los dos extremos y nunca se sale, ni con un 1 exacto', () => {
    expect(randomInt(2, 5, () => 0)).toBe(2);
    expect(randomInt(2, 5, () => 0.999)).toBe(5);
    expect(randomInt(2, 5, () => 1)).toBe(5);
  });

  it('pickOne avisa si no hay de dónde elegir', () => {
    expect(() => pickOne([], () => 0)).toThrow('lista vacía');
  });

  it('shuffle conserva los elementos y no toca el original', () => {
    const items = [1, 2, 3, 4, 5];
    expect([...shuffle(items, seededRandom(3))].sort()).toEqual(items);
    expect(items).toEqual([1, 2, 3, 4, 5]);
  });

  it('shuffleUnordered nunca devuelve el orden de partida', () => {
    for (let seed = 0; seed < 50; seed += 1) {
      expect(shuffleUnordered(['a', 'b'], seededRandom(seed))).toEqual(['b', 'a']);
    }
  });
});
