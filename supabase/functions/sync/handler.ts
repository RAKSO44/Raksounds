/**
 * Guarda en la cuenta el progreso hecho en un dispositivo y lo devuelve en otro.
 * Aquí se valida lo que llega y se cambia cada código por su Id de catálogo; los
 * SPs solo leen y escriben, con los permisos de quien llama (RLS).
 */

type Row = Readonly<Record<string, unknown>>;

export interface Backend {
  /** El usuario de la sesión que trae la petición, o `null`. */
  currentUserId(): Promise<string | null>;
  /** Llama a un SP del esquema `api` como ese usuario. */
  rpc(name: string, args?: Record<string, unknown>): Promise<readonly Row[]>;
}

export type Reply = { readonly ok: boolean } & Row;

const fail = (problem: string): Reply => ({ ok: false, problem });

/** Tope de filas que devuelve la API de Supabase de una vez. */
const MAX_ROWS = 1000;
const PAGE = 500;
const CHUNK = 500;
const LIMITS = { sessions: 500, scales: 500, activities: 100, answers: 500, scores: 200 };
const MAX_INTEGER = 2_147_483_647;

/* ---------- Lo que llega: nada se da por bueno ---------- */

const isRow = (value: unknown): value is Row =>
  typeof value === 'object' && value !== null && !Array.isArray(value);
const list = (value: unknown): readonly unknown[] => (Array.isArray(value) ? value : []);
const isUuid = (value: unknown): value is string =>
  typeof value === 'string' && /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(value);
const isDate = (value: unknown): value is string =>
  typeof value === 'string' && /^\d{4}-\d\d-\d\dT/.test(value) && !Number.isNaN(Date.parse(value));
const isInteger = (value: unknown, min = 0, max = MAX_INTEGER): value is number =>
  Number.isSafeInteger(value) && (value as number) >= min && (value as number) <= max;
const isText = (value: unknown, max: number): value is string =>
  typeof value === 'string' && value !== '' && value.length <= max && !value.includes('\u0000');

/* ---------- Catálogos ---------- */

const CATALOGS = {
  platform: ['SP_TPlataforma_Obtener', 'IdPlataforma'],
  activity: ['SP_TActividad_Obtener', 'IdActividad'],
  status: ['SP_TActividadEstado_Obtener', 'IdActividadEstado'],
  concept: ['SP_TExperienciaConcepto_Obtener', 'IdExperienciaConcepto'],
  skill: ['SP_TEjercicioTipo_Obtener', 'IdEjercicioTipo'],
  result: ['SP_TRespuestaResultado_Obtener', 'IdRespuestaResultado'],
  interval: ['SP_TIntervalo_Obtener', 'IdIntervalo'],
  sonority: ['SP_TAcordeTipo_Obtener', 'IdAcordeTipo'],
  fn: ['SP_TAcordeFuncion_Obtener', 'IdAcordeFuncion'],
  note: ['SP_TNota_Obtener', 'IdNota'],
  scale: ['SP_TEscalaTipo_Obtener', 'IdEscalaTipo'],
} as const;
type CatalogName = keyof typeof CATALOGS;

/** Id por código, de los catálogos pedidos. */
async function loadCatalogs<N extends CatalogName>(
  backend: Backend,
  names: readonly N[],
): Promise<Record<N, ReadonlyMap<unknown, number>>> {
  const loaded = await Promise.all(
    names.map(async (name) => {
      const [procedure, column] = CATALOGS[name];
      const rows = await backend.rpc(procedure);
      return [name, new Map(rows.map((row) => [row.Codigo, row[column] as number]))] as const;
    }),
  );
  return Object.fromEntries(loaded) as Record<N, ReadonlyMap<unknown, number>>;
}
type Catalogs = Record<CatalogName, ReadonlyMap<unknown, number>>;

/* ---------- De código a Id. `null`: la fila no sirve ---------- */

interface DetailRow {
  readonly procedure: string;
  readonly values: Record<string, unknown>;
}

function detailRow(detail: unknown, catalogs: Catalogs): DetailRow | null {
  if (!isRow(detail)) return null;
  const { interval, sonority, fn } = catalogs;
  switch (detail.kind) {
    case 'lesson':
      if (!isText(detail.expected, 2000) || !isText(detail.given, 2000)) return null;
      return {
        procedure: 'SP_TRespuestaLeccion_Insertar',
        values: { p_RespuestaEsperada: detail.expected, p_RespuestaDada: detail.given },
      };
    case 'interval': {
      const correct = interval.get(detail.correct);
      const chosen = interval.get(detail.chosen);
      if (correct === undefined || chosen === undefined) return null;
      return {
        procedure: 'SP_TRespuestaIntervalo_Insertar',
        values: { p_IdIntervalo_Correcto: correct, p_IdIntervalo_Elegido: chosen },
      };
    }
    case 'singInterval': {
      const id = interval.get(detail.interval);
      if (id === undefined || !isInteger(detail.cents, -MAX_INTEGER)) return null;
      return {
        procedure: 'SP_TRespuestaEntonacionIntervalo_Insertar',
        values: { p_IdIntervalo: id, p_DesviacionCent: detail.cents },
      };
    }
    case 'singNote': {
      const chord = sonority.get(detail.sonority);
      const role = fn.get(detail.fn);
      if (chord === undefined || role === undefined) return null;
      if (!isInteger(detail.inversion) || !isInteger(detail.cents, -MAX_INTEGER)) return null;
      return {
        procedure: 'SP_TRespuestaEntonacionAcorde_Insertar',
        values: {
          p_IdAcordeTipo: chord,
          p_IdAcordeFuncion: role,
          p_Inversion: detail.inversion,
          p_DesviacionCent: detail.cents,
        },
      };
    }
    default:
      return null;
  }
}

interface AnswerRow {
  readonly position: number;
  readonly attempt: number;
  readonly values: Record<string, unknown>;
  readonly detail: DetailRow;
}

function answerRow(answer: unknown, catalogs: Catalogs): AnswerRow | null {
  if (!isRow(answer)) return null;
  const { position, attempt, durationMs, replays } = answer;
  const skill = catalogs.skill.get(answer.skill);
  const result = catalogs.result.get(answer.result);
  const detail = detailRow(answer.detail, catalogs);
  if (skill === undefined || result === undefined || detail === null) return null;
  if (!isInteger(position, 1) || !isInteger(attempt, 1)) return null;
  if (!isInteger(durationMs) || !isInteger(replays)) return null;
  return {
    position,
    attempt,
    detail,
    values: {
      p_IdEjercicioTipo: skill,
      p_Posicion: position,
      p_NumeroIntento: attempt,
      p_IdRespuestaResultado: result,
      p_DuracionMs: durationMs,
      p_TotalRepeticion: replays,
    },
  };
}

interface ActivityRow {
  readonly id: string;
  readonly sessionId: string;
  readonly startedAt: string;
  readonly values: Record<string, unknown>;
  readonly answers: readonly AnswerRow[];
  readonly xp: readonly Record<string, unknown>[];
}

function activityRow(item: Row, catalogs: Catalogs): ActivityRow | null {
  const { id, sessionId, startedAt, endedAt, total, seed, durationMs, isReview } = item;
  const activity = catalogs.activity.get(item.activity);
  const status = catalogs.status.get(item.status);
  if (!isUuid(id) || !isUuid(sessionId) || !isDate(startedAt) || !isDate(endedAt)) return null;
  if (activity === undefined || status === undefined || typeof isReview !== 'boolean') return null;
  if (!isInteger(total) || !isInteger(durationMs)) return null;
  if (!isInteger(seed, Number.MIN_SAFE_INTEGER, Number.MAX_SAFE_INTEGER)) return null;

  const answers = list(item.answers).map((answer) => answerRow(answer, catalogs));
  const xp = list(item.xp).map((award) => {
    if (!isRow(award) || !isInteger(award.points)) return null;
    const concept = catalogs.concept.get(award.concept);
    return concept === undefined
      ? null
      : { p_IdExperienciaConcepto: concept, p_Puntos: award.points };
  });
  // Entera o nada: guardarla sin una parte la daría por completa.
  if (answers.length > LIMITS.answers || answers.includes(null) || xp.includes(null)) return null;
  return {
    id,
    sessionId,
    startedAt,
    answers: answers.filter((answer) => answer !== null),
    xp: xp.filter((award) => award !== null),
    values: {
      p_IdentificadorLocal: id,
      p_IdActividad: activity,
      p_IdActividadEstado: status,
      p_EsReintento: isReview,
      p_TotalEjercicio: total,
      p_Semilla: seed,
      p_DuracionMs: durationMs,
      p_FechaInicio: startedAt,
      p_FechaFin: endedAt,
    },
  };
}

interface ScaleRow {
  readonly id: string;
  readonly sessionId: string;
  readonly startedAt: string;
  readonly values: Record<string, unknown>;
}

function scaleRow(item: Row, catalogs: Catalogs): ScaleRow | null {
  const { id, sessionId, startedAt, notes, durationMs } = item;
  const scale = catalogs.scale.get(item.scale);
  const root = catalogs.note.get(item.root);
  if (!isUuid(id) || !isUuid(sessionId) || !isDate(startedAt)) return null;
  if (scale === undefined || root === undefined) return null;
  if (!isInteger(notes) || !isInteger(durationMs)) return null;
  return {
    id,
    sessionId,
    startedAt,
    values: {
      p_IdentificadorLocal: id,
      p_IdEscalaTipo: scale,
      p_IdNota: root,
      p_TotalNotaTocada: notes,
      p_DuracionMs: durationMs,
      p_FechaInicio: startedAt,
    },
  };
}

function deviceValues(item: Row, catalogs: Catalogs): Record<string, unknown> | null {
  const platform = catalogs.platform.get(item.platform);
  if (platform === undefined) return null;
  if (!isText(item.appVersion, 20) || !isText(item.timeZone, 50)) return null;
  return {
    p_IdPlataforma: platform,
    p_VersionApp: item.appVersion,
    p_ZonaHoraria: item.timeZone,
  };
}

interface SessionRow {
  readonly id: string;
  readonly lastSeenAt: string;
  readonly values: Record<string, unknown>;
}

function sessionRow(item: Row, catalogs: Catalogs): SessionRow | null {
  const { id, startedAt, lastSeenAt } = item;
  const device = deviceValues(item, catalogs);
  if (!isUuid(id) || !isDate(startedAt) || !isDate(lastSeenAt) || device === null) return null;
  return {
    id,
    lastSeenAt,
    values: {
      p_IdentificadorLocal: id,
      ...device,
      p_FechaInicio: startedAt,
      p_FechaFin: lastSeenAt,
    },
  };
}

/** Separa lo que sirve de los UUID de lo que no. */
function sift<T>(
  items: readonly unknown[],
  read: (item: Row) => T | null,
  rejected: string[],
): T[] {
  const good: T[] = [];
  for (const item of items) {
    const row = isRow(item) ? read(item) : null;
    if (row !== null) good.push(row);
    else if (isRow(item) && typeof item.id === 'string') rejected.push(item.id);
  }
  return good;
}

/* ---------- Escribir ---------- */

function chunks<T>(items: readonly T[], size: number): T[][] {
  return Array.from({ length: Math.ceil(items.length / size) }, (_, index) =>
    items.slice(index * size, (index + 1) * size),
  );
}

/** Los SPs reciben un arreglo por columna: de filas a columnas. */
async function insert(
  backend: Backend,
  procedure: string,
  rows: readonly Record<string, unknown>[],
): Promise<void> {
  for (const chunk of chunks(rows, CHUNK)) {
    const columns = Object.keys(chunk[0]);
    await backend.rpc(
      procedure,
      Object.fromEntries(columns.map((column) => [column, chunk.map((row) => row[column])])),
    );
  }
}

async function idsByUuid(
  backend: Backend,
  table: 'Sesion' | 'ActividadRealizada',
  uuids: readonly string[],
): Promise<Map<string, number>> {
  const ids = new Map<string, number>();
  for (const chunk of chunks([...new Set(uuids)], CHUNK)) {
    const rows = await backend.rpc(`SP_T${table}_ObtenerPorIdentificadorLocal`, {
      p_IdentificadorLocal: chunk,
    });
    for (const row of rows) ids.set(row.IdentificadorLocal as string, row[`Id${table}`] as number);
  }
  return ids;
}

/** Las respuestas de unas actividades. Si no caben en una consulta, la parte en dos. */
async function answersOf(backend: Backend, ids: readonly number[]): Promise<readonly Row[]> {
  if (ids.length === 0) return [];
  const rows = await backend.rpc('SP_RespuestaObtenerPorIdActividadRealizada', {
    p_IdActividadRealizada: ids,
  });
  if (rows.length < MAX_ROWS || ids.length === 1) return rows;
  const half = Math.ceil(ids.length / 2);
  return [
    ...(await answersOf(backend, ids.slice(0, half))),
    ...(await answersOf(backend, ids.slice(half))),
  ];
}

const need = (ids: ReadonlyMap<string, number>, uuid: string): number => {
  const id = ids.get(uuid);
  if (id === undefined) throw new Error(`Sin Id tras guardar: ${uuid}`);
  return id;
};

async function saveSessions(
  backend: Backend,
  sessions: readonly SessionRow[],
  used: readonly { readonly sessionId: string; readonly startedAt: string }[],
  device: Record<string, unknown>,
): Promise<Map<string, number>> {
  const uuids = [...sessions.map(({ id }) => id), ...used.map(({ sessionId }) => sessionId)];
  const saved = await idsByUuid(backend, 'Sesion', uuids);

  // La que ya estaba seguía abierta cuando subió: ahora se sabe que duró más.
  for (const session of sessions) {
    const id = saved.get(session.id);
    if (id === undefined) continue;
    await backend.rpc('SP_TSesion_ActualizarFechaFin', {
      p_IdSesion: id,
      p_FechaFin: session.lastSeenAt,
    });
  }

  const fresh = new Map(
    sessions.filter(({ id }) => !saved.has(id)).map(({ id, values }) => [id, values]),
  );
  // Lo hecho en una sesión que no se guardó necesita una igualmente: sin duración,
  // no altera el tiempo de uso.
  for (const { sessionId, startedAt } of used) {
    if (saved.has(sessionId) || fresh.has(sessionId)) continue;
    fresh.set(sessionId, {
      p_IdentificadorLocal: sessionId,
      ...device,
      p_FechaInicio: startedAt,
      p_FechaFin: startedAt,
    });
  }
  if (fresh.size === 0) return saved;
  await insert(backend, 'SP_TSesion_Insertar', [...fresh.values()]);
  return idsByUuid(backend, 'Sesion', uuids);
}

async function saveAnswers(
  backend: Backend,
  activities: readonly ActivityRow[],
  ids: ReadonlyMap<string, number>,
): Promise<void> {
  const answers = activities.flatMap(({ id, answers: rows }) =>
    rows.map((answer) => ({ ...answer, activityId: need(ids, id) })),
  );
  if (answers.length === 0) return;
  await insert(
    backend,
    'SP_TRespuesta_Insertar',
    answers.map(({ activityId, values }) => ({ p_IdActividadRealizada: activityId, ...values })),
  );
  // Se leen todas, no solo las nuevas: un envío cortado pudo dejarlas sin detalle.
  const key = (activity: unknown, position: unknown, attempt: unknown) =>
    `${activity}/${position}/${attempt}`;
  const saved = new Map(
    (await answersOf(backend, [...new Set(answers.map(({ activityId }) => activityId))])).map(
      (row) => [key(row.IdActividadRealizada, row.Posicion, row.NumeroIntento), row.IdRespuesta],
    ),
  );
  const details = new Map<string, Record<string, unknown>[]>();
  for (const { activityId, position, attempt, detail } of answers) {
    const id = saved.get(key(activityId, position, attempt));
    if (id === undefined) throw new Error('Respuesta sin Id tras guardarla');
    const rows = details.get(detail.procedure) ?? [];
    rows.push({ p_IdRespuesta: id, ...detail.values });
    details.set(detail.procedure, rows);
  }
  for (const [procedure, rows] of details) await insert(backend, procedure, rows);
}

/* ---------- Acciones ---------- */

async function upload(body: Row, backend: Backend): Promise<Reply> {
  const sent = {
    sessions: list(body.sessions),
    activities: list(body.activities),
    scales: list(body.scales),
  };
  if (
    sent.sessions.length > LIMITS.sessions ||
    sent.activities.length > LIMITS.activities ||
    sent.scales.length > LIMITS.scales
  ) {
    return fail('invalid-data');
  }
  // Las claves de CATALOGS son justo las de CatalogName.
  const catalogs = await loadCatalogs(backend, Object.keys(CATALOGS) as CatalogName[]);
  const device = isRow(body.device) ? deviceValues(body.device, catalogs) : null;
  if (device === null) return fail('invalid-data');

  const rejected: string[] = [];
  const sessions = sift(sent.sessions, (item) => sessionRow(item, catalogs), rejected);
  const activities = sift(sent.activities, (item) => activityRow(item, catalogs), rejected);
  const scales = sift(sent.scales, (item) => scaleRow(item, catalogs), rejected);

  // Si algo se corta a mitad, la app lo reenvía entero y cada paso omite lo que ya está.
  const sessionIds = await saveSessions(backend, sessions, [...activities, ...scales], device);
  await insert(
    backend,
    'SP_TEscalaPracticada_Insertar',
    scales.map(({ sessionId, values }) => ({ ...values, p_IdSesion: need(sessionIds, sessionId) })),
  );
  await insert(
    backend,
    'SP_TActividadRealizada_Insertar',
    activities.map(({ sessionId, values }) => ({
      ...values,
      p_IdSesion: need(sessionIds, sessionId),
    })),
  );
  const ids = await idsByUuid(
    backend,
    'ActividadRealizada',
    activities.map(({ id }) => id),
  );
  await saveAnswers(backend, activities, ids);
  await insert(
    backend,
    'SP_TExperiencia_Insertar',
    activities.flatMap(({ id, xp }) =>
      xp.map((award) => ({ p_IdActividadRealizada: need(ids, id), ...award })),
    ),
  );
  return { ok: true, rejected };
}

async function download(body: Row, backend: Backend): Promise<Reply> {
  if (!isInteger(body.page, 1, 100_000)) return fail('invalid-data');
  const page = { p_NumeroPagina: body.page, p_TamanoPagina: PAGE };
  const [catalogs, activities, xp] = await Promise.all([
    loadCatalogs(backend, ['activity', 'status', 'concept']),
    backend.rpc('SP_TActividadRealizada_ObtenerPaginado', page),
    backend.rpc('SP_ExperienciaObtenerPaginado', page),
  ]);
  const codes = (name: 'activity' | 'status' | 'concept') =>
    new Map([...catalogs[name]].map(([code, id]) => [id as unknown, code]));
  const [activityCodes, statusCodes, conceptCodes] = [
    codes('activity'),
    codes('status'),
    codes('concept'),
  ];
  return {
    ok: true,
    more: activities.length === PAGE || xp.length === PAGE,
    activities: activities.map((row) => ({
      id: row.IdentificadorLocal,
      serverId: row.IdActividadRealizada,
      activity: activityCodes.get(row.IdActividad),
      status: statusCodes.get(row.IdActividadEstado),
      isReview: row.EsReintento,
      total: row.TotalEjercicio,
      durationMs: row.DuracionMs,
      endedAt: row.FechaFin,
    })),
    xp: xp.map((row) => ({
      serverId: row.IdActividadRealizada,
      concept: conceptCodes.get(row.IdExperienciaConcepto),
      points: row.Puntos,
    })),
  };
}

/** Los aciertos de una actividad, contados de sus respuestas: no se guardan. */
async function scores(body: Row, backend: Backend): Promise<Reply> {
  const ids = list(body.ids);
  if (ids.length > LIMITS.scores || !ids.every((id) => isInteger(id, 1, Number.MAX_SAFE_INTEGER))) {
    return fail('invalid-data');
  }
  const [{ result }, rows] = await Promise.all([
    loadCatalogs(backend, ['result']),
    answersOf(backend, ids as number[]),
  ]);
  /** Por actividad y ejercicio: cómo salió a la primera y si acabó bien. */
  const activities = new Map<unknown, Map<unknown, { first: unknown; solved: boolean }>>();
  const ordered = [...rows].sort(
    (a, b) => (a.NumeroIntento as number) - (b.NumeroIntento as number),
  );
  for (const row of ordered) {
    const exercises = activities.get(row.IdActividadRealizada) ?? new Map();
    activities.set(row.IdActividadRealizada, exercises);
    const solved = row.IdRespuestaResultado === result.get('Correcto');
    const known = exercises.get(row.Posicion);
    if (known === undefined) {
      exercises.set(row.Posicion, { first: row.IdRespuestaResultado, solved });
    } else if (solved) known.solved = true;
  }
  return {
    ok: true,
    scores: [...activities].map(([serverId, exercises]) => {
      const all = [...exercises.values()];
      const correct = all.filter(({ first }) => first === result.get('Correcto')).length;
      return {
        serverId,
        correct,
        close: all.filter(({ first }) => first === result.get('Casi')).length,
        corrected: all.filter(({ solved }) => solved).length - correct,
      };
    }),
  };
}

export async function handleSync(body: unknown, backend: Backend): Promise<Reply> {
  if (!isRow(body)) return fail('invalid-data');
  if ((await backend.currentUserId()) === null) return fail('session-ended');
  switch (body.action) {
    case 'upload':
      return upload(body, backend);
    case 'download':
      return download(body, backend);
    case 'scores':
      return scores(body, backend);
    default:
      return fail('invalid-data');
  }
}
