import { ActivityRef } from '../activity';
import { insertRow } from '../insertRow';
import { mergeDatabases } from '../mergeDatabases';
import { totalXp, xpOfActivity } from '../queries';
import { recordActivity } from '../recordActivity';
import { EMPTY_DATABASE, ExperienceDatabase } from '../tables';

const NOW = new Date('2026-12-26T12:00:00.000Z');
const lesson1: ActivityRef = { type: 'practice', module: 'figures', set: 'lesson1' };
const theory: ActivityRef = { type: 'theory', module: 'notes' };

const add = (database: ExperienceDatabase, ref: ActivityRef, localId: string, day: number) =>
  recordActivity(
    database,
    ref,
    { total: 10, correct: 10, close: 0, corrected: 0, durationMs: 1000 },
    { localId, now: new Date(Date.UTC(2026, 11, day, 12)) },
  );
const ids = (database: ExperienceDatabase) =>
  database.T_ActividadRealizada.map((row) => row.IdentificadorLocal);

describe('mergeDatabases', () => {
  it('une los dos en orden de fecha y conserva los puntos de cada actividad', () => {
    const account = add(add(EMPTY_DATABASE, theory, 'a', 20), lesson1, 'c', 24);
    const guest = add(EMPTY_DATABASE, lesson1, 'b', 22);
    const merged = mergeDatabases(account, guest, NOW);
    expect(ids(merged)).toEqual(['a', 'b', 'c']);
    expect(totalXp(merged)).toBe(totalXp(account) + totalXp(guest));
    expect(xpOfActivity(merged, 'b')).toEqual(xpOfActivity(guest, 'b'));
    expect(xpOfActivity(merged, 'c')).toEqual(xpOfActivity(account, 'c'));
  });

  it('repetirlo no duplica nada', () => {
    const guest = add(EMPTY_DATABASE, lesson1, 'b', 22);
    const once = mergeDatabases(EMPTY_DATABASE, guest, NOW);
    expect(mergeDatabases(once, guest, NOW)).toEqual(once);
  });

  it('busca la actividad por su código: el mismo Id puede ser otra en cada base', () => {
    const at = NOW.toISOString();
    const shifted = insertRow(
      EMPTY_DATABASE,
      'T_ExperienciaConcepto',
      { Codigo: 'Antiguo', Nombre: 'x', Descripcion: 'x', Orden: 1 },
      at,
    ).database;
    const guest = add(EMPTY_DATABASE, lesson1, 'b', 22);
    const merged = mergeDatabases(shifted, guest, NOW);
    expect(xpOfActivity(merged, 'b')).toEqual(xpOfActivity(guest, 'b'));
  });

  it('después de unir se puede seguir registrando, y la primera vez no se paga otra vez', () => {
    const merged = mergeDatabases(EMPTY_DATABASE, add(EMPTY_DATABASE, lesson1, 'b', 22), NOW);
    const next = add(merged, lesson1, 'd', 27);
    expect(xpOfActivity(next, 'd').map((award) => award.concept)).toEqual(['Base']);
  });
});
