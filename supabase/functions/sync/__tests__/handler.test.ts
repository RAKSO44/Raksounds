import { Backend, handleSync } from '../handler';

const uuid = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`;
const AT = '2026-12-25T10:00:00.000Z';
const LATER = '2026-12-25T10:05:00.000Z';
const device = { platform: 'Android', appVersion: '1.0.0', timeZone: 'America/Lima' };

/** Códigos de cada catálogo; su Id es su posición, desde 1. */
const CODES: Record<string, [id: string, ...codes: string[]]> = {
  SP_TPlataforma_Obtener: ['IdPlataforma', 'Android', 'Web'],
  SP_TActividad_Obtener: ['IdActividad', 'NotasMusicalesTeoria', 'NotasMusicalesPractica'],
  SP_TActividadEstado_Obtener: ['IdActividadEstado', 'Terminada', 'Abandonada'],
  SP_TExperienciaConcepto_Obtener: ['IdExperienciaConcepto', 'Base', 'PrimeraVez'],
  SP_TEjercicioTipo_Obtener: ['IdEjercicioTipo', 'FiguraNombrar'],
  SP_TRespuestaResultado_Obtener: ['IdRespuestaResultado', 'Correcto', 'Casi', 'Incorrecto'],
};

/** Una fila por posición, a partir de un arreglo por columna. */
function toRows(args: Record<string, unknown>): Record<string, unknown>[] {
  const columns = Object.entries(args as Record<string, unknown[]>);
  return columns[0][1].map((_, index) =>
    Object.fromEntries(columns.map(([name, values]) => [name.slice(2), values[index]])),
  );
}

/** Los SPs en memoria, con lo que importa de ellos: los UNIQUE y quién los llama. */
function fakeBackend(userId: string | null = 'ana') {
  const tables: Record<string, Record<string, unknown>[]> = {};
  const table = (name: string) => (tables[name] ??= []);
  const KEYS: Record<string, string[]> = {
    Experiencia: ['IdActividadRealizada', 'IdExperienciaConcepto'],
    Respuesta: ['IdActividadRealizada', 'Posicion', 'NumeroIntento'],
    RespuestaLeccion: ['IdRespuesta'],
  };
  const rpc = jest.fn(async (name: string, args: Record<string, unknown> = {}) => {
    if (name in CODES) {
      const [column, ...codes] = CODES[name];
      return codes.map((Codigo, index) => ({ Codigo, [column]: index + 1 }));
    }
    const insert = /^SP_T(\w+)_Insertar$/.exec(name)?.[1];
    if (insert !== undefined) {
      const key = KEYS[insert] ?? ['IdentificadorLocal'];
      for (const row of toRows(args)) {
        if (table(insert).some((old) => key.every((column) => old[column] === row[column])))
          continue;
        table(insert).push({ ...row, [`Id${insert}`]: table(insert).length + 1 });
      }
      return [];
    }
    const byUuid = /^SP_T(\w+)_ObtenerPorIdentificadorLocal$/.exec(name)?.[1];
    if (byUuid !== undefined) {
      const wanted = args.p_IdentificadorLocal as unknown[];
      return table(byUuid).filter((row) => wanted.includes(row.IdentificadorLocal));
    }
    if (name === 'SP_TSesion_ActualizarFechaFin') {
      const row = table('Sesion').find((item) => item.IdSesion === args.p_IdSesion);
      if (row !== undefined) row.FechaFin = args.p_FechaFin;
      return [];
    }
    if (name === 'SP_RespuestaObtenerPorIdActividadRealizada') {
      const wanted = args.p_IdActividadRealizada as unknown[];
      return table('Respuesta').filter((row) => wanted.includes(row.IdActividadRealizada));
    }
    const page = /^SP_T?(\w+?)_?ObtenerPaginado$/.exec(name)?.[1];
    if (page !== undefined) {
      const size = args.p_TamanoPagina as number;
      const from = ((args.p_NumeroPagina as number) - 1) * size;
      return table(page).slice(from, from + size);
    }
    return [];
  });
  const backend: Backend = { currentUserId: async () => userId, rpc };
  return { backend, rpc, table };
}

const answer = (position: number, attempt: number, result: string) => ({
  skill: 'FiguraNombrar',
  position,
  attempt,
  result,
  durationMs: 900,
  replays: 0,
  detail: { kind: 'lesson', expected: 'half', given: 'half' },
});
const activity = (n: number, changes: Record<string, unknown> = {}) => ({
  id: uuid(n),
  sessionId: uuid(99),
  activity: 'NotasMusicalesPractica',
  status: 'Terminada',
  isReview: false,
  total: 15,
  seed: 7,
  durationMs: 1000,
  startedAt: AT,
  endedAt: LATER,
  answers: [answer(1, 1, 'Correcto'), answer(2, 1, 'Incorrecto'), answer(2, 2, 'Correcto')],
  xp: [{ concept: 'Base', points: 5 }],
  ...changes,
});
const upload = (activities: unknown[], sessions: unknown[] = []) => ({
  action: 'upload',
  device,
  sessions,
  activities,
  scales: [],
});

it('sin sesión no hace nada', async () => {
  const { backend, rpc } = fakeBackend(null);
  expect(await handleSync(upload([activity(1)]), backend)).toEqual({
    ok: false,
    problem: 'session-ended',
  });
  expect(rpc).not.toHaveBeenCalled();
});

it('si se corta a mitad, repetir el envío lo completa sin duplicar', async () => {
  const { backend, rpc, table } = fakeBackend();
  const real = rpc.getMockImplementation()!;
  rpc.mockImplementation(async (name, args) => {
    if (name === 'SP_TRespuestaLeccion_Insertar') throw new Error('corte');
    return real(name, args);
  });
  await expect(handleSync(upload([activity(1)]), backend)).rejects.toThrow('corte');
  rpc.mockImplementation(real);
  for (let i = 0; i < 2; i++) {
    expect(await handleSync(upload([activity(1)]), backend)).toEqual({ ok: true, rejected: [] });
  }
  expect(table('ActividadRealizada')).toHaveLength(1);
  expect(table('Respuesta')).toHaveLength(3);
  expect(table('RespuestaLeccion')).toHaveLength(3);
  expect(table('Experiencia')).toHaveLength(1);
});

it('una sesión que ya estaba solo avanza su final; la que falta se crea sin duración', async () => {
  const { backend, table } = fakeBackend();
  const session = { id: uuid(99), ...device, startedAt: AT, lastSeenAt: AT };
  await handleSync(upload([], [session]), backend);
  await handleSync(
    upload([activity(1, { sessionId: uuid(50) })], [{ ...session, lastSeenAt: LATER }]),
    backend,
  );
  expect(table('Sesion')).toMatchObject([
    { IdentificadorLocal: uuid(99), FechaInicio: AT, FechaFin: LATER },
    { IdentificadorLocal: uuid(50), FechaInicio: AT, FechaFin: AT },
  ]);
});

it('lo que no es válido se devuelve entero, y lo demás se guarda', async () => {
  const { backend, table } = fakeBackend();
  const reply = await handleSync(
    upload([
      activity(1),
      activity(2, { activity: 'NoExiste' }),
      activity(3, { answers: [{ ...answer(1, 1, 'Correcto'), detail: null }] }),
      activity(4, { xp: [{ concept: 'Base', points: -5 }] }),
      activity(5, { endedAt: 'ayer' }),
    ]),
    backend,
  );
  expect(reply).toEqual({ ok: true, rejected: [uuid(2), uuid(3), uuid(4), uuid(5)] });
  expect(table('ActividadRealizada')).toHaveLength(1);
});

it('un envío desmedido o sin forma se rechaza', async () => {
  const { backend } = fakeBackend();
  const invalid = { ok: false, problem: 'invalid-data' };
  expect(await handleSync(null, backend)).toEqual(invalid);
  expect(await handleSync({ action: 'borrar' }, backend)).toEqual(invalid);
  expect(await handleSync({ ...upload([]), device: {} }, backend)).toEqual(invalid);
  expect(await handleSync(upload(Array(101).fill(activity(1))), backend)).toEqual(invalid);
  expect(await handleSync({ action: 'scores', ids: ['1'] }, backend)).toEqual(invalid);
});

it('devuelve lo guardado con sus códigos, y los aciertos contados de las respuestas', async () => {
  const { backend } = fakeBackend();
  await handleSync(upload([activity(1)]), backend);
  expect(await handleSync({ action: 'download', page: 1 }, backend)).toEqual({
    ok: true,
    more: false,
    activities: [
      {
        id: uuid(1),
        serverId: 1,
        activity: 'NotasMusicalesPractica',
        status: 'Terminada',
        isReview: false,
        total: 15,
        durationMs: 1000,
        endedAt: LATER,
      },
    ],
    xp: [{ serverId: 1, concept: 'Base', points: 5 }],
  });
  expect(await handleSync({ action: 'scores', ids: [1] }, backend)).toEqual({
    ok: true,
    scores: [{ serverId: 1, correct: 1, close: 0, corrected: 1 }],
  });
});
