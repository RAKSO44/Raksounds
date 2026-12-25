import {
  barUnitsOf,
  beatCount,
  beatStrength,
  beatUnitsOf,
  denominatorOf,
  figureOfDenominator,
  Meter,
  meterLabel,
  meterReading,
  METERS,
  numberWord,
  pulseStrengths,
} from '..';

const twoFour: Meter = { beats: 2, beatFigure: 'quarter' };
const threeFour: Meter = { beats: 3, beatFigure: 'quarter' };
const fourFour: Meter = { beats: 4, beatFigure: 'quarter' };

const sixEight: Meter = { beats: 6, beatFigure: 'eighth' };

describe('indicador de compás', () => {
  it('los más comunes son 3/4, 4/4 y 6/8', () => {
    expect(METERS.map(meterLabel)).toEqual(['3/4', '4/4', '6/8']);
  });

  it('se lee como una fracción, con el singular para un solo pulso', () => {
    expect(meterReading(threeFour)).toBe('tres cuartos');
    expect(meterReading(fourFour)).toBe('cuatro cuartos');
    expect(meterReading(sixEight)).toBe('seis octavos');
    expect(meterReading({ beats: 2, beatFigure: 'half' })).toBe('dos medios');
    expect(meterReading({ beats: 12, beatFigure: 'sixteenth' })).toBe('doce dieciseisavos');
    expect(meterReading({ beats: 5, beatFigure: 'whole' })).toBe('cinco enteros');
    expect(meterReading({ beats: 1, beatFigure: 'quarter' })).toBe('un cuarto');
  });

  it('nombra los números del 1 al 12 y nada fuera de eso', () => {
    expect(numberWord(1)).toBe('uno');
    expect(numberWord(12)).toBe('doce');
    expect(() => numberWord(13)).toThrow(RangeError);
    expect(() => numberWord(0)).toThrow(RangeError);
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

  it('en 6/8 el cuarto pulso es semifuerte', () => {
    expect([0, 1, 2, 3, 4, 5, 6].map((beat) => beatStrength(sixEight, beat))).toEqual([
      'strong',
      'weak',
      'weak',
      'semiStrong',
      'weak',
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

describe('pulseStrengths', () => {
  it('da la fuerza de cada golpe seguido, compás tras compás (lo que suena en el metrónomo)', () => {
    expect(pulseStrengths(8, 4)).toEqual([
      'strong',
      'weak',
      'semiStrong',
      'weak',
      'strong',
      'weak',
      'semiStrong',
      'weak',
    ]);
    expect(pulseStrengths(4, 3)).toEqual(['strong', 'weak', 'weak', 'strong']);
    expect(pulseStrengths(0, 4)).toEqual([]);
  });
});
