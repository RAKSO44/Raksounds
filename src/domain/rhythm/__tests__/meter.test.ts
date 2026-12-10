import {
  barUnitsOf,
  beatCount,
  beatStrength,
  beatUnitsOf,
  denominatorOf,
  figureOfDenominator,
  Meter,
  meterLabel,
  METERS,
} from '..';

const twoFour: Meter = { beats: 2, beatFigure: 'quarter' };
const threeFour: Meter = { beats: 3, beatFigure: 'quarter' };
const fourFour: Meter = { beats: 4, beatFigure: 'quarter' };

describe('cifra indicadora', () => {
  it('el módulo enseña 2/4, 3/4 y 4/4', () => {
    expect(METERS.map(meterLabel)).toEqual(['2/4', '3/4', '4/4']);
  });

  it('el denominador dice qué figura vale un pulso: cuántas caben en una redonda', () => {
    expect(denominatorOf({ beats: 2, beatFigure: 'whole' })).toBe(1);
    expect(denominatorOf({ beats: 2, beatFigure: 'half' })).toBe(2);
    expect(denominatorOf(fourFour)).toBe(4);
    expect(denominatorOf({ beats: 3, beatFigure: 'eighth' })).toBe(8);
    expect(denominatorOf({ beats: 3, beatFigure: 'sixteenth' })).toBe(16);
  });

  it('cada denominador nombra su figura, y uno que no existe no nombra ninguna', () => {
    expect([1, 2, 4, 8, 16].map(figureOfDenominator)).toEqual([
      'whole',
      'half',
      'quarter',
      'eighth',
      'sixteenth',
    ]);
    expect(figureOfDenominator(3)).toBeNull();
  });
});

describe('duración del compás', () => {
  it('un pulso dura lo que su figura; el compás, el numerador por eso', () => {
    expect(beatUnitsOf(fourFour)).toBe(4);
    expect(barUnitsOf(twoFour)).toBe(8);
    expect(barUnitsOf(threeFour)).toBe(12);
    expect(barUnitsOf(fourFour)).toBe(16);
    expect(barUnitsOf({ beats: 2, beatFigure: 'half' })).toBe(16);
  });
});

describe('pulsos fuertes y débiles', () => {
  it('2/4: fuerte, débil', () => {
    expect([0, 1, 2, 3].map((beat) => beatStrength(twoFour, beat))).toEqual([
      'strong',
      'weak',
      'strong',
      'weak',
    ]);
  });

  it('3/4: fuerte, débil, débil', () => {
    expect([0, 1, 2, 3].map((beat) => beatStrength(threeFour, beat))).toEqual([
      'strong',
      'weak',
      'weak',
      'strong',
    ]);
  });

  it('4/4: fuerte, débil, semifuerte, débil', () => {
    expect([0, 1, 2, 3, 4].map((beat) => beatStrength(fourFour, beat))).toEqual([
      'strong',
      'weak',
      'semiStrong',
      'weak',
      'strong',
    ]);
  });

  it('la cuenta vuelve a 1 en cada compás', () => {
    expect([0, 1, 2, 3, 4, 5].map((beat) => beatCount(threeFour, beat))).toEqual([
      1, 2, 3, 1, 2, 3,
    ]);
  });
});
