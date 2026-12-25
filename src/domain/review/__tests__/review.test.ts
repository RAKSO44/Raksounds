import { parsePositions, parseRoundReview, roundItems } from '../review';

describe('repaso de una ronda', () => {
  it('trae exactamente los ejercicios fallados, con su posición original', () => {
    const review = parseRoundReview('2,4', '77');
    expect(review).toEqual({ positions: [2, 4], from: 77 });
    expect(roundItems(['a', 'b', 'c', 'd'], review)).toEqual([
      { position: 2, exercise: 'b' },
      { position: 4, exercise: 'd' },
    ]);
  });

  it('sin posiciones válidas es una ronda normal', () => {
    expect(parsePositions('x,0,-1,2.5')).toEqual([]);
    expect(parseRoundReview('', '77')).toBeNull();
    expect(roundItems(['a', 'b'], null)).toHaveLength(2);
  });
});
