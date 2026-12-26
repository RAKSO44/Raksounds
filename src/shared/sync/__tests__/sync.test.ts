import { AppState } from 'react-native';

import type { Profile } from '@/domain/account';
import { totalXp } from '@/domain/experience';
import type { IProgressSyncService, RemoteActivity } from '@/domain/sync';
import { useAccountStore } from '@/shared/account';
import { recordActivity, useExperienceStore } from '@/shared/experience';
import { useLessonProgressStore } from '@/shared/lesson-progress';
import { recordScaleNote, storedUsage } from '@/shared/usage';

import { dropAccountData, hasPendingPractice, startProgressSync, syncProgress } from '..';

const profile = (userId: string): Profile => ({
  userId,
  email: 'x@x.com',
  username: userId,
  firstName: '',
  lastName: '',
  instruments: [],
});
const enterAs = (userId: string | null) =>
  useAccountStore.setState({ profile: userId === null ? null : profile(userId) });

/** Una cuenta en memoria: guarda por UUID, como el servidor. */
function fakeServer() {
  const rows = new Map<string, RemoteActivity>();
  const service: jest.Mocked<IProgressSyncService> = {
    upload: jest.fn(async ({ activities }) => {
      for (const item of activities) {
        if (!rows.has(item.id)) rows.set(item.id, { ...item, serverId: rows.size + 1 });
      }
      return { ok: true as const, value: [] };
    }),
    download: jest.fn(async () => ({ ok: true as const, value: [...rows.values()] })),
    scores: jest.fn(async (_ids: readonly number[]) => ({ ok: true as const, value: [] })),
  };
  return { service, rows };
}
const OFFLINE = { ok: false, problem: 'offline' } as const;

const practise = () => {
  recordActivity(
    { type: 'theory', module: 'notes' },
    { total: 0, correct: 0, close: 0, corrected: 0, durationMs: 1000 },
  );
  useLessonProgressStore.getState().completeTheory('notes');
  recordScaleNote('major', { letter: 'C', accidental: 0 });
};
const xp = () => totalXp(useExperienceStore.getState().database);
const theory = () => useLessonProgressStore.getState().modules.notes?.theoryCompleted;

let user = 0;
beforeEach(() => enterAs(`user-${++user}`));
afterEach(() => enterAs(null));

describe('syncProgress', () => {
  it('sin cuenta no envía nada', async () => {
    const { service } = fakeServer();
    enterAs(null);
    expect(await syncProgress(service, { download: true })).toBe('done');
    expect(service.upload).not.toHaveBeenCalled();
    expect(service.download).not.toHaveBeenCalled();
  });

  it('sin internet lo conserva, y al volver sube una sola vez', async () => {
    const { service, rows } = fakeServer();
    practise();
    service.upload.mockResolvedValueOnce(OFFLINE);
    expect(await syncProgress(service)).toBe('offline');
    expect([hasPendingPractice(), xp()]).toEqual([true, 5]);

    expect(await syncProgress(service)).toBe('done');
    expect(hasPendingPractice()).toBe(false);
    expect(storedUsage('scale')).toEqual([]);
    expect([rows.size, xp()]).toEqual([1, 5]);
    await syncProgress(service);
    expect(service.upload).toHaveBeenCalledTimes(2);
  });

  it('lo que el servidor no acepta sigue pendiente', async () => {
    const { service } = fakeServer();
    practise();
    service.upload.mockImplementationOnce(async ({ activities }) => ({
      ok: true,
      value: activities.map(({ id }) => id),
    }));
    await syncProgress(service);
    expect(hasPendingPractice()).toBe(true);
  });

  it('en otro dispositivo recupera la experiencia y la ruta', async () => {
    const { service } = fakeServer();
    practise();
    await syncProgress(service);
    // Otro dispositivo: la misma cuenta, sin nada guardado.
    const me = useAccountStore.getState().profile;
    enterAs(null);
    dropAccountData(me!.userId);
    useAccountStore.setState({ profile: me });
    expect([xp(), theory()]).toEqual([0, undefined]);

    expect(await syncProgress(service, { download: true })).toBe('done');
    expect([xp(), theory(), hasPendingPractice()]).toEqual([5, true, false]);
  });

  it('si se cierra la sesión mientras baja, no se mezcla con lo de nadie', async () => {
    const { service } = fakeServer();
    practise();
    await syncProgress(service);
    const saved = await service.download();
    service.download.mockImplementationOnce(async () => {
      enterAs('otra');
      return saved;
    });
    await syncProgress(service, { download: true });
    expect([xp(), theory()]).toEqual([0, undefined]);
  });
});

describe('startProgressSync', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => {
    jest.useRealTimers();
    jest.restoreAllMocks();
  });
  const pass = (ms: number) => jest.advanceTimersByTimeAsync(ms);

  it('baja al abrir, sube tras practicar y reintenta solo si falla', async () => {
    let change: (state: 'active') => void = () => {};
    jest.spyOn(AppState, 'addEventListener').mockImplementation((_type, listener) => {
      change = listener as typeof change;
      return { remove: jest.fn() };
    });
    const { service } = fakeServer();
    const stop = startProgressSync(service);
    await pass(0);
    expect(service.download).toHaveBeenCalledTimes(1);

    service.upload.mockClear();
    service.upload.mockResolvedValueOnce(OFFLINE);
    practise();
    await pass(5_000);
    expect(service.upload).toHaveBeenCalledTimes(1);
    await pass(30_000);
    expect(service.upload).toHaveBeenCalledTimes(2);
    expect(hasPendingPractice()).toBe(false);

    change('active');
    await pass(60_000);
    expect(service.upload).toHaveBeenCalledTimes(2);
    expect(service.download).toHaveBeenCalledTimes(1);

    stop();
    practise();
    await pass(60_000);
    expect(service.upload).toHaveBeenCalledTimes(2);
  });
});
