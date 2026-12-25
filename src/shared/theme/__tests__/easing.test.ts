import { easeOut } from '../easing';

describe('easeOut', () => {
  it('va de 0 a 1 frenando al llegar', () => {
    expect(easeOut(0)).toBe(0);
    expect(easeOut(0.5)).toBeCloseTo(0.875);
    expect(easeOut(1)).toBe(1);
  });

  it('no retrocede si el primer fotograma llega con un tiempo negativo', () => {
    expect(easeOut(-0.05)).toBe(0);
  });
});
