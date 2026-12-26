import { EMPTY_DATABASE, recordActivity } from '../../experience';
import { ActivityRecord, SessionRecord } from '../../usage';
import { ABANDONED_AFTER_MS, ACTIVITIES_PER_BATCH, planUpload, ROWS_PER_BATCH } from '..';

const NOW = new Date('2026-12-25T12:00:00.000Z');
const device = { platform: 'Web', appVersion: '1.0.0', timeZone: 'UTC' } as const;
const ago = (ms: number) => new Date(NOW.getTime() - ms).toISOString();

const session = (id: string): SessionRecord => ({
  id,
  ...device,
  startedAt: ago(1000),
  lastSeenAt: ago(0),
});
const activity = (id: string, changes: Partial<ActivityRecord> = {}): ActivityRecord => ({
  id,
  sessionId: 's',
  activity: 'NotasMusicalesTeoria',
  status: 'Terminada',
  isReview: false,
  total: 0,
  seed: 0,
  durationMs: 10,
  startedAt: ago(10),
  endedAt: ago(0),
  answers: [],
  ...changes,
});
const withTheory = (localId: string) =>
  recordActivity(
    EMPTY_DATABASE,
    { type: 'theory', module: 'notes' },
    { total: 0, correct: 0, close: 0, corrected: 0, durationMs: 2000 },
    { localId, now: NOW },
  );
const EMPTY = { sessions: [], activities: [], scales: [], database: EMPTY_DATABASE, uploaded: [] };
const options = { device, open: new Set<string>(), now: NOW, closing: false };
const ids = (plan: ReturnType<typeof planUpload>) =>
  plan.batches.flatMap((batch) => batch.activities.map(({ id }) => id));

describe('planUpload', () => {
  it('sin nada pendiente no hay envíos; una sesión sola no es práctica', () => {
    expect(planUpload(EMPTY, options)).toEqual({ batches: [], hasPractice: false });
    const plan = planUpload({ ...EMPTY, sessions: [session('s')] }, options);
    expect(plan).toMatchObject({ hasPractice: false, batches: [{ sessions: [{ id: 's' }] }] });
  });

  it('una abandonada espera a llevar un rato quieta, salvo al cerrar la sesión', () => {
    const activities = [
      activity('reciente', { status: 'Abandonada' }),
      activity('quieta', { status: 'Abandonada', endedAt: ago(ABANDONED_AFTER_MS + 1) }),
      activity('abierta', { status: 'Abandonada', endedAt: ago(ABANDONED_AFTER_MS * 2) }),
    ];
    const open = new Set(['abierta']);
    expect(ids(planUpload({ ...EMPTY, activities }, { ...options, open }))).toEqual(['quieta']);
    expect(
      ids(planUpload({ ...EMPTY, activities }, { ...options, open, closing: true })).sort(),
    ).toEqual(['quieta', 'reciente']);
  });

  it('sube los puntos con su actividad, y la da por terminada si los tiene', () => {
    const plan = planUpload(
      {
        ...EMPTY,
        database: withTheory('a'),
        activities: [activity('a', { status: 'Abandonada' })],
      },
      options,
    );
    expect(plan.batches[0].activities).toMatchObject([
      { id: 'a', status: 'Terminada', xp: [{ concept: 'PrimeraVez', points: 5 }] },
    ]);
  });

  it('la experiencia sin registro de uso sube igual, una sola vez', () => {
    const database = withTheory('vieja');
    expect(planUpload({ ...EMPTY, database }, options).batches[0].activities).toMatchObject([
      { id: 'vieja', sessionId: 'vieja', activity: 'NotasMusicalesTeoria', answers: [] },
    ]);
    expect(planUpload({ ...EMPTY, database, uploaded: ['vieja'] }, options).batches).toEqual([]);
  });

  it('parte lo mucho en envíos, con todas las sesiones antes que lo hecho en ellas', () => {
    const count = ACTIVITIES_PER_BATCH + 1;
    const { batches } = planUpload(
      {
        ...EMPTY,
        sessions: Array.from({ length: ROWS_PER_BATCH + 1 }, (_, i) => session(`s${i}`)),
        activities: Array.from({ length: count }, (_, i) => activity(`a${i}`)),
      },
      options,
    );
    expect(batches.map((batch) => [batch.sessions.length, batch.activities.length])).toEqual([
      [ROWS_PER_BATCH, 0],
      [1, ACTIVITIES_PER_BATCH],
      [0, 1],
    ]);
  });
});
