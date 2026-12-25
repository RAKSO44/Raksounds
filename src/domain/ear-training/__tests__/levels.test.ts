import { ALL_INTERVAL_IDS } from '../intervals';
import {
  EXERCISE_LEVELS,
  hasScopeChoice,
  intervalsInScope,
  LAST_LEVEL_NUMBER,
  levelByNumber,
  parseLevelScope,
} from '../levels';

describe('EXERCISE_LEVELS', () => {
  it('son seis niveles numerados de 1 a 6', () => {
    expect(EXERCISE_LEVELS.map((level) => level.number)).toEqual([1, 2, 3, 4, 5, 6]);
    expect(LAST_LEVEL_NUMBER).toBe(6);
  });

  it('cada nivel contiene todos los intervalos del anterior más los suyos', () => {
    EXERCISE_LEVELS.forEach((level, index) => {
      const previous = EXERCISE_LEVELS[index - 1];
      if (previous) {
        expect(level.intervals).toEqual([...previous.intervals, ...level.added]);
      } else {
        expect(level.intervals).toEqual(level.added);
      }
    });
  });

  it('el nivel 1 empieza por las referencias más estables', () => {
    expect(EXERCISE_LEVELS[0].intervals).toEqual(['P8', 'P5', 'P1']);
  });

  it('cada nivel añade lo acordado', () => {
    expect(EXERCISE_LEVELS.slice(1).map((level) => level.added)).toEqual([
      ['M3'],
      ['M2', 'M6'],
      ['P4', 'M7'],
      ['m3'],
      ['TT'],
    ]);
  });

  it('el último nivel cubre todos menos la 2ª, la 6ª y la 7ª menores', () => {
    const last = EXERCISE_LEVELS[LAST_LEVEL_NUMBER - 1];
    expect([...last.intervals].sort()).toEqual(
      ALL_INTERVAL_IDS.filter((id) => !['m2', 'm6', 'm7'].includes(id)).sort(),
    );
  });

  it('ningún nivel repite un intervalo', () => {
    for (const level of EXERCISE_LEVELS) {
      expect(new Set(level.intervals).size).toBe(level.intervals.length);
    }
  });
});

describe('levelByNumber', () => {
  it('devuelve el nivel pedido', () => {
    expect(levelByNumber(3)?.number).toBe(3);
  });

  it('devuelve null si el número no existe (parámetro de ruta inválido)', () => {
    expect(levelByNumber(0)).toBeNull();
    expect(levelByNumber(99)).toBeNull();
    expect(levelByNumber(Number.NaN)).toBeNull();
  });
});

describe('alcance de un nivel', () => {
  it('con los anteriores o solo lo que añade', () => {
    const level = EXERCISE_LEVELS[1];
    expect(intervalsInScope(level, 'all')).toEqual(['P8', 'P5', 'P1', 'M3']);
    expect(intervalsInScope(level, 'own')).toEqual(['M3']);
  });

  it('solo hay algo que elegir desde el nivel 2', () => {
    expect(EXERCISE_LEVELS.map(hasScopeChoice)).toEqual([false, true, true, true, true, true]);
  });

  it('un alcance desconocido en la ruta es el acumulado', () => {
    expect(parseLevelScope('own')).toBe('own');
    expect(parseLevelScope('otro')).toBe('all');
    expect(parseLevelScope(undefined)).toBe('all');
  });
});
