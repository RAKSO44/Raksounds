import { AppState, AppStateStatus } from 'react-native';
import { act, renderHook } from '@testing-library/react-native';

import { ActivityRef } from '@/domain/experience';
import { AnswerLog } from '@/domain/usage';

import { useAccountStore } from '@/shared/account';

import { recordScaleNote, storedUsage, useActivityLog, useSessionTracking } from '..';

const lesson: ActivityRef = { type: 'practice', module: 'figures', set: 'lesson1' };
const plan = { ref: lesson, total: 12, seed: 99, isReview: false };
const answer: AnswerLog = {
  skill: 'FiguraNombrar',
  position: 1,
  attempt: 1,
  result: 'Correcto',
  durationMs: 1000,
  replays: 0,
  detail: { kind: 'lesson', expected: 'half', given: 'half' },
};

/** Cambia el estado de la app como lo haría el sistema. */
let changeState: (state: AppStateStatus) => void = () => {};

/** Cada test empieza una hora después: lo anterior ya es otra sesión. */
let clock = Date.parse('2026-12-25T10:00:00.000Z');
beforeEach(() => {
  clock += 3_600_000;
  jest.useFakeTimers({ now: clock });
  jest.spyOn(AppState, 'addEventListener').mockImplementation((_type, listener) => {
    // Solo se escucha "change", cuyo argumento es el estado.
    changeState = listener as typeof changeState;
    return { remove: jest.fn() };
  });
});
afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
});

const since = <T extends { startedAt: string }>(records: T[]) =>
  records
    .filter(({ startedAt }) => Date.parse(startedAt) >= clock)
    .sort((a, b) => a.startedAt.localeCompare(b.startedAt));
const wait = (ms: number) => act(async () => jest.advanceTimersByTime(ms));

describe('una actividad', () => {
  it('se da por abandonada hasta que se termina', async () => {
    const { result } = await renderHook(() => useActivityLog(plan));
    result.current.answer(answer);
    // Aunque el sistema cierre la app ahora mismo, esto ya está guardado.
    expect(since(storedUsage('activity'))).toEqual([
      expect.objectContaining({
        activity: 'FigurasMusicalesLeccion1',
        status: 'Abandonada',
        total: 12,
        seed: 99,
        answers: [answer],
      }),
    ]);

    await wait(5000);
    const finished = result.current.finish();
    expect(finished.durationMs).toBe(5000);
    expect(since(storedUsage('activity'))).toEqual([
      expect.objectContaining({ id: finished.id, status: 'Terminada', durationMs: 5000 }),
    ]);
    // Terminar dos veces, o salir después, no la cambia.
    await wait(5000);
    expect(result.current.finish()).toEqual(finished);
  });

  it('salir la deja abandonada, con el tiempo que se estuvo', async () => {
    const { unmount } = await renderHook(() => useActivityLog(plan));
    await wait(3000);
    await unmount();
    await wait(3000);
    expect(since(storedUsage('activity'))).toEqual([
      expect.objectContaining({ status: 'Abandonada', durationMs: 3000, answers: [] }),
    ]);
  });

  it('no cuenta el tiempo con la app en segundo plano', async () => {
    await renderHook(() => useSessionTracking());
    const { result } = await renderHook(() => useActivityLog(plan));
    await wait(4000);
    await act(async () => changeState('background'));
    await wait(600_000);
    await act(async () => changeState('active'));
    await wait(1000);
    expect(result.current.finish().durationMs).toBe(5000);
  });
});

describe('una sesión', () => {
  it('avanza mientras la app está en pantalla y se corta al salir un rato', async () => {
    await renderHook(() => useSessionTracking());
    await wait(60_000);
    await act(async () => changeState('background'));
    await wait(10_000);
    await act(async () => changeState('active'));
    expect(since(storedUsage('session'))).toHaveLength(1);

    await act(async () => changeState('background'));
    await wait(600_000);
    await act(async () => changeState('active'));
    const sessions = since(storedUsage('session'));
    expect(sessions).toHaveLength(2);
    expect(Date.parse(sessions[0].lastSeenAt) - Date.parse(sessions[0].startedAt)).toBe(70_000);
    expect(sessions[0].timeZone).not.toBe('');
  });
});

it('las notas de una escala se suman a la misma práctica', async () => {
  const root = { letter: 'E', accidental: -1 } as const;
  recordScaleNote('naturalMinor', root);
  await wait(2000);
  recordScaleNote('naturalMinor', root);
  recordScaleNote('major', root);
  const [session] = since(storedUsage('session'));
  expect(since(storedUsage('scale'))).toEqual([
    expect.objectContaining({
      scale: 'EscalaMenorNatural',
      root: 'MiBemol',
      notes: 2,
      durationMs: 2000,
      sessionId: session.id,
    }),
    expect.objectContaining({ scale: 'EscalaMayorNatural', notes: 1 }),
  ]);
});

it('una actividad termina en el cajón donde empezó, aunque se cierre la sesión a mitad', async () => {
  const profile = {
    userId: 'ana-id',
    email: 'ana@x.com',
    username: 'ana',
    firstName: '',
    lastName: '',
    instruments: [],
  };
  useAccountStore.setState({ profile });
  const { result } = await renderHook(() => useActivityLog(plan));
  await act(async () => useAccountStore.setState({ profile: null }));
  result.current.finish();
  expect(since(storedUsage('activity'))).toEqual([]);
  useAccountStore.setState({ profile });
  expect(storedUsage('activity')).toMatchObject([{ status: 'Terminada' }]);
  useAccountStore.setState({ profile: null });
});
