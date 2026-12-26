import { EMPTY_DATABASE, recordActivity, totalXp, xpOfActivity } from '../../experience';
import { completeTheory, EMPTY_PROGRESS, mergeProgress, recordPractice } from '../../lessons';
import {
  addRemote,
  backfillHistory,
  missingActivities,
  progressFromHistory,
  RemoteActivity,
} from '..';

const NOW = new Date('2026-12-26T12:00:00.000Z');
const AT = '2026-12-25T10:00:00.000Z';
const remote = (id: string, activity: string, changes: Partial<RemoteActivity> = {}) => ({
  id,
  serverId: Number(id),
  activity,
  status: 'Terminada',
  isReview: false,
  total: 15,
  durationMs: 1000,
  // Como lo escribe Postgres.
  endedAt: '2026-12-25T10:00:00+00:00',
  xp: [{ concept: 'PrimeraVez', points: 10 }],
  ...changes,
});
const pull = (items: RemoteActivity[], database = EMPTY_DATABASE) =>
  addRemote(
    database,
    missingActivities(database, items),
    [{ serverId: 2, correct: 13, close: 0, corrected: 1 }],
    NOW,
  );

describe('bajar el progreso', () => {
  const items = [
    remote('1', 'NotasMusicalesTeoria', { total: 0, xp: [{ concept: 'PrimeraVez', points: 5 }] }),
    remote('2', 'NotasMusicalesPractica'),
    remote('3', 'SilenciosLeccion1'),
    remote('4', 'SilenciosLeccion2'),
    remote('5', 'FigurasMusicalesLeccion1', { xp: [{ concept: 'Base', points: 5 }] }),
    remote('6', 'IdentificacionIntervaloNivel1'),
  ];

  it('en un dispositivo vacío recupera la experiencia y lo completado', () => {
    const database = pull(items);
    expect(totalXp(database)).toBe(50);
    const progress = progressFromHistory(database);
    expect(progress.notes).toMatchObject({
      theoryCompleted: true,
      theoryCompletedAt: AT,
      practiceCompleted: true,
      bestScore: 13,
      attempts: 1,
    });
    expect(progress.rests).toMatchObject({
      practiceCompleted: true,
      completedSets: ['lesson1', 'lesson2'],
    });
    // Se hizo, pero no se completó.
    expect(progress.figures).toMatchObject({ practiceCompleted: false, completedSets: [] });
  });

  it('bajar dos veces no cambia nada', () => {
    const database = pull(items);
    expect(missingActivities(database, items)).toEqual([]);
    const progress = progressFromHistory(database);
    const { notes, rests } = mergeProgress(progress, progress, Math.max);
    expect({ notes, rests }).toEqual({ notes: progress.notes, rests: progress.rests });
  });

  it('se salta lo abandonado y lo que esta versión no conoce', () => {
    const others = [
      remote('7', 'NotasMusicalesTeoria', { status: 'Abandonada' }),
      remote('8', 'ModuloDelFuturoTeoria'),
    ];
    expect(missingActivities(EMPTY_DATABASE, others)).toEqual([]);
  });

  it('si la actividad llegó antes que sus puntos, la siguiente vez los completa', () => {
    const early = pull([remote('2', 'NotasMusicalesPractica', { xp: [] })]);
    const later = pull([remote('2', 'NotasMusicalesPractica')], early);
    expect(later.T_ActividadRealizada).toHaveLength(1);
    expect(totalXp(later)).toBe(10);
  });
});

describe('lo completado antes de que hubiera experiencia', () => {
  const id = () => {
    let count = 0;
    return () => `nuevo-${++count}`;
  };

  it('entra al historial con 0 puntos, y solo una vez', () => {
    const progress = {
      notes: recordPractice(completeTheory(EMPTY_PROGRESS, AT), 14, 15, AT),
      // De cuando la práctica del módulo era una sola.
      figures: { ...EMPTY_PROGRESS, practiceCompleted: true, practiceCompletedAt: AT },
    };
    const database = backfillHistory(EMPTY_DATABASE, progress, id(), NOW);
    expect(totalXp(database)).toBe(0);
    const known = progressFromHistory(database);
    expect(known.notes).toMatchObject({ theoryCompleted: true, practiceCompleted: true });
    expect(known.figures).toMatchObject({ theoryCompleted: false, practiceCompleted: true });
    expect(backfillHistory(database, progress, id(), NOW)).toBe(database);
  });

  it('no quita los puntos de completarlo de nuevo', () => {
    const progress = { notes: completeTheory(EMPTY_PROGRESS, AT) };
    const database = recordActivity(
      backfillHistory(EMPTY_DATABASE, progress, id(), NOW),
      { type: 'theory', module: 'notes' },
      { total: 0, correct: 0, close: 0, corrected: 0, durationMs: 0 },
      { localId: 'x', now: NOW },
    );
    expect(xpOfActivity(database, 'x')).toEqual([{ concept: 'PrimeraVez', points: 5 }]);
  });
});
