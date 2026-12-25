import { EXERCISE_LEVELS } from '../../ear-training';
import { CHORD_LEVELS } from '../../singing';
import { ActivityRef, splitAwards } from '../activity';
import { seedCatalogs } from '../catalogs';
import { insertRow } from '../insertRow';
import { totalXp, xpByGroup, xpOfActivity } from '../queries';
import { ActivityResult, createLocalId, localDay, recordActivity } from '../recordActivity';
import { EMPTY_DATABASE } from '../tables';

const AT = '2026-12-23T15:00:00.000Z';
const lesson1: ActivityRef = { type: 'practice', module: 'figures', set: 'lesson1' };
const mixed: ActivityRef = { type: 'practice', module: 'figures', set: 'mixed' };
const notes: ActivityRef = { type: 'practice', module: 'notes', set: null };
const theory: ActivityRef = { type: 'theory', module: 'notes' };
const level2: ActivityRef = { type: 'round', exercise: 'interval', level: 2, scope: 'all' };

const score = (correct: number, total: number, extra: Partial<ActivityResult> = {}) => ({
  total,
  correct,
  close: 0,
  corrected: 0,
  durationMs: 1000,
  ...extra,
});

/** Un usuario que va haciendo actividades; cada una devuelve lo que dio por concepto. */
function player() {
  let database = EMPTY_DATABASE;
  let count = 0;
  return {
    do(ref: ActivityRef, result: ActivityResult) {
      count += 1;
      const localId = `id-${count}`;
      database = recordActivity(database, ref, result, { localId, now: new Date(AT) });
      return Object.fromEntries(xpOfActivity(database, localId).map((a) => [a.concept, a.points]));
    },
    db: () => database,
  };
}

describe('puntos de la ruta', () => {
  it('lección nueva sin errores 20; repetirla 5, sin extras', () => {
    const user = player();
    expect(user.do(lesson1, score(12, 12))).toEqual({ Base: 5, PrimeraVez: 10, Precision: 5 });
    expect(user.do(lesson1, score(12, 12))).toEqual({ Base: 5 });
    expect(user.do(lesson1, score(6, 12, { corrected: 6 }))).toEqual({ Base: 5 });
    expect(totalXp(user.db())).toBe(30);
  });

  it('corregir suma, pero con errores nunca se gana tanto como sin ellos', () => {
    for (let correct = 0; correct < 15; correct += 1) {
      const points = player().do(lesson1, score(correct, 15, { corrected: 15 - correct }));
      expect(points.Correccion).toBeGreaterThan(0);
      expect((points.Precision ?? 0) + points.Correccion).toBeLessThanOrEqual(4);
    }
    expect(player().do(lesson1, score(13, 15, { corrected: 2 }))).toEqual({
      Base: 5,
      PrimeraVez: 10,
      Precision: 3,
      Correccion: 1,
    });
  });

  it('la mixta da siempre lo mismo', () => {
    const user = player();
    expect(user.do(mixed, score(15, 15))).toEqual({ Base: 10, Precision: 5 });
    expect(user.do(mixed, score(15, 15))).toEqual({ Base: 10, Precision: 5 });
  });

  it('la teoría da 5 una vez; releerla queda registrada sin puntos', () => {
    const user = player();
    expect(user.do(theory, score(0, 0))).toEqual({ PrimeraVez: 5 });
    expect(user.do(theory, score(0, 0))).toEqual({});
    expect(user.db().T_ActividadRealizada).toHaveLength(2);
  });
});

describe('"Repasar fallos"', () => {
  const retry = { passed: true };

  it('sin aprobar da 5; al completarla en el repaso se cobra la primera vez', () => {
    const user = player();
    expect(user.do(notes, score(9, 15))).toEqual({ Base: 5 });
    expect(user.do(notes, score(2, 6, { retry: { passed: false } }))).toEqual({ Repaso: 2 });
    // El tope de 5 es del intento, no de cada repaso.
    expect(user.do(notes, score(4, 4, { retry }))).toEqual({ PrimeraVez: 10, Repaso: 3 });
    expect(user.do(notes, score(4, 4, { retry }))).toEqual({});
  });

  it('paga también lo que ya se había corregido, y al repetir una lección', () => {
    const user = player();
    user.do(lesson1, score(10, 12, { corrected: 2 }));
    expect(user.do(lesson1, score(1, 2, { corrected: 1, retry }))).toEqual({ Repaso: 2 });
    expect(user.do(lesson1, score(9, 12, { corrected: 3 }))).toEqual({ Base: 5 });
    expect(user.do(lesson1, score(3, 3, { retry }))).toEqual({ Repaso: 3 });
  });

  it('un mismo fallo no se cobra dos veces', () => {
    const user = player();
    user.do(mixed, score(14, 15));
    expect(user.do(mixed, score(0, 1, { corrected: 1, retry }))).toEqual({ Repaso: 1 });
    expect(user.do(mixed, score(1, 1, { retry }))).toEqual({});
  });

  it('en una ronda paga el repaso, sin superar el nivel', () => {
    const user = player();
    expect(user.do(level2, score(7, 10))).toEqual({ Base: 10 });
    expect(user.do(level2, score(3, 3, { retry: { passed: false } }))).toEqual({ Repaso: 3 });
    expect(user.do(level2, score(8, 10))).toMatchObject({ PrimeraVez: 10 });
  });
});

it('separa lo que vale la actividad de sus bonus', () => {
  const precision = { concept: 'Precision', points: 3 } as const;
  expect(splitAwards([{ concept: 'Base', points: 10 }, precision])).toEqual({
    base: 10,
    bonuses: [precision],
  });
  expect(splitAwards([precision]).base).toBe(0);
});

describe('rondas', () => {
  it('superar el nivel paga una vez; la ronda no baja al repetirla', () => {
    const user = player();
    expect(user.do(level2, score(7, 10))).toEqual({ Base: 10 });
    expect(user.do(level2, score(8, 10))).toEqual({ Base: 10, PrimeraVez: 10, Precision: 3 });
    expect(user.do(level2, score(8, 10))).toEqual({ Base: 10, Precision: 3 });
    expect(user.do(level2, score(4, 10))).toEqual({ Base: 5 });
  });

  it('entonación: "casi" vale medio acierto, corregir suma y "solo este nivel" no lo supera', () => {
    const sing = { type: 'round', exercise: 'singInterval', level: 2 } as const;
    const user = player();
    expect(user.do({ ...sing, scope: 'own' }, score(10, 10))).toEqual({ Base: 10, Precision: 5 });
    expect(user.do({ ...sing, scope: 'all' }, score(7, 10, { close: 2, corrected: 3 }))).toEqual({
      Base: 10,
      PrimeraVez: 10,
      Precision: 3,
      Correccion: 1,
    });
  });
});

describe('base de datos', () => {
  it('separa la experiencia por origen, y lo que nunca se hizo también sale', () => {
    const user = player();
    user.do(lesson1, score(12, 12));
    user.do(level2, score(8, 10));
    const groups = xpByGroup(user.db());
    const of = (code: string) => groups.find((row) => row.group === code);
    expect(of('FigurasMusicales')).toMatchObject({ section: 'Ruta', points: 20, timesDone: 1 });
    expect(of('IdentificacionIntervalo')).toMatchObject({ section: 'Ejercicios', points: 23 });
    expect(of('EntonacionNota')).toMatchObject({ points: 0, timesDone: 0, lastDay: null });
    expect(groups.reduce((sum, row) => sum + row.points, 0)).toBe(totalXp(user.db()));
  });

  it('hay una actividad de catálogo para cada nivel que se puede jugar', () => {
    for (const { number } of EXERCISE_LEVELS) {
      for (const exercise of ['interval', 'note', 'singInterval'] as const) {
        player().do({ type: 'round', exercise, level: number, scope: 'all' }, score(5, 10));
      }
    }
    for (const { number } of CHORD_LEVELS) {
      player().do(
        { type: 'round', exercise: 'singNote', level: number, scope: 'all' },
        score(5, 10),
      );
    }
  });

  it('sembrar dos veces no duplica ni cambia los Id', () => {
    const seeded = seedCatalogs(EMPTY_DATABASE, AT);
    expect(seedCatalogs(seeded, AT)).toBe(seeded);
  });

  it('rechaza una FK inexistente y un identificador repetido', () => {
    const seeded = seedCatalogs(EMPTY_DATABASE, AT);
    expect(() =>
      insertRow(
        seeded,
        'T_Experiencia',
        { IdActividadRealizada: 99, IdExperienciaConcepto: 1, Puntos: 5 },
        AT,
      ),
    ).toThrow('FK_T_Experiencia');
    const context = { localId: 'igual', now: new Date(AT) };
    const once = recordActivity(seeded, theory, score(0, 0), context);
    expect(() => recordActivity(once, theory, score(0, 0), context)).toThrow('UQ_');
  });

  it('el día es el del reloj del usuario y el identificador es un UUID v4', () => {
    expect(localDay(new Date(2026, 0, 5, 23, 59))).toBe('2026-01-05');
    expect(createLocalId(Math.random)).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/,
    );
  });
});
