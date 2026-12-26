import { ExperienceDatabase, xpOfActivity } from '../experience';
import { ActivityRecord, ScaleRecord, SessionRecord } from '../usage';
import { UploadActivity, UploadBatch } from './types';

/**
 * Una actividad abandonada puede seguir abierta en otra pestaña del navegador,
 * y en el servidor ya no se corrige: se espera a que lleve un rato quieta.
 */
export const ABANDONED_AFTER_MS = 10 * 60_000;

/** Por envío: una tanda cabe de sobra en lo que la función procesa de una vez. */
export const ACTIVITIES_PER_BATCH = 20;
export const ROWS_PER_BATCH = 200;

export interface StoredProgress {
  readonly sessions: readonly SessionRecord[];
  readonly activities: readonly ActivityRecord[];
  readonly scales: readonly ScaleRecord[];
  readonly database: ExperienceDatabase;
  /** UUID de las actividades que ya están en la cuenta. */
  readonly uploaded: readonly string[];
}

interface UploadOptions {
  readonly device: UploadBatch['device'];
  /** Las que se están haciendo ahora mismo. */
  readonly open: ReadonlySet<string>;
  readonly now: Date;
  /** Se va a cerrar la sesión: no hay un "después" al que esperar. */
  readonly closing: boolean;
}

export interface UploadPlan {
  readonly batches: readonly UploadBatch[];
  /** ¿Hay algo que se practicó? Las sesiones solas son tiempo de uso. */
  readonly hasPractice: boolean;
}

function chunks<T>(items: readonly T[], size: number): T[][] {
  return Array.from({ length: Math.ceil(items.length / size) }, (_, index) =>
    items.slice(index * size, (index + 1) * size),
  );
}

function pendingActivities(
  { activities, database, uploaded }: StoredProgress,
  { open, now, closing }: UploadOptions,
): UploadActivity[] {
  const done = new Map(database.T_ActividadRealizada.map((row) => [row.IdentificadorLocal, row]));
  const recorded = new Set(activities.map(({ id }) => id));
  const ready = activities
    .filter(({ id, status, endedAt }) => {
      if (done.has(id) || status === 'Terminada') return true;
      return !open.has(id) && (closing || now.getTime() - Date.parse(endedAt) > ABANDONED_AFTER_MS);
    })
    .map((record): UploadActivity => ({
      ...record,
      // Con experiencia, se terminó: manda sobre un registro que no llegó a guardarse.
      status: done.has(record.id) ? 'Terminada' : record.status,
      xp: xpOfActivity(database, record.id),
    }));

  const known = new Set(uploaded);
  const codes = new Map(database.T_Actividad.map((row) => [row.Id, row.Codigo]));
  // Experiencia de antes de que se registrara el uso: sin respuestas ni sesión.
  const older = database.T_ActividadRealizada.filter(
    ({ IdentificadorLocal: id }) => !known.has(id) && !recorded.has(id),
  ).map((row): UploadActivity => ({
    id: row.IdentificadorLocal,
    // Una sesión propia, siempre la misma: el servidor la crea sin duración.
    sessionId: row.IdentificadorLocal,
    activity: codes.get(row.IdActividad) ?? '',
    status: 'Terminada',
    isReview: row.EsReintento,
    total: row.TotalEjercicio,
    seed: 0,
    durationMs: row.DuracionMs,
    startedAt: new Date(Date.parse(row.FechaRealizacion) - row.DuracionMs).toISOString(),
    endedAt: row.FechaRealizacion,
    answers: [],
    xp: xpOfActivity(database, row.IdentificadorLocal),
  }));
  return [...older, ...ready].sort((a, b) => a.endedAt.localeCompare(b.endedAt));
}

/** Lo que falta subir, en envíos. Las sesiones van antes que lo hecho en ellas. */
export function planUpload(stored: StoredProgress, options: UploadOptions): UploadPlan {
  const { device } = options;
  const activities = chunks(pendingActivities(stored, options), ACTIVITIES_PER_BATCH);
  const scales = chunks(stored.scales, ROWS_PER_BATCH);
  const work = Array.from({ length: Math.max(activities.length, scales.length) }, (_, index) => ({
    activities: activities[index] ?? [],
    scales: scales[index] ?? [],
  }));
  const sessions = chunks(stored.sessions, ROWS_PER_BATCH);

  // El último envío de sesiones lleva ya las primeras actividades.
  const lead = Math.max(0, sessions.length - 1);
  const total = Math.max(sessions.length, lead + work.length);
  const batches = Array.from({ length: total }, (_, index): UploadBatch => ({
    device,
    sessions: sessions[index] ?? [],
    activities: work[index - lead]?.activities ?? [],
    scales: work[index - lead]?.scales ?? [],
  }));
  return { batches, hasPractice: work.length > 0 };
}
