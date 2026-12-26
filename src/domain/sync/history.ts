import {
  activityCode,
  ActivityRef,
  activityRefByCode,
  ExperienceDatabase,
  historyOf,
  HistoryEntry,
  mergeDatabases,
  withoutActivities,
} from '../experience';
import {
  EMPTY_PROGRESS,
  isSetCompleted,
  LESSON_MODULES,
  ModuleId,
  ModuleProgress,
  practiceLessons,
  progressOf,
  ProgressMap,
  hasPractice,
} from '../lessons';
import { ActivityScore, RemoteActivity } from './types';

/** Lo de la cuenta que este dispositivo no tiene, o tiene sin sus puntos. */
export function missingActivities(
  database: ExperienceDatabase,
  remote: readonly RemoteActivity[],
): RemoteActivity[] {
  const paid = new Set(database.T_Experiencia.map((row) => row.IdActividadRealizada));
  const hasPoints = new Map(
    database.T_ActividadRealizada.map((row) => [row.IdentificadorLocal, paid.has(row.Id)]),
  );
  return remote.filter(
    ({ id, activity, status, xp }) =>
      status === 'Terminada' &&
      // De una versión más nueva de la app: entrará cuando esta se actualice.
      activityRefByCode(activity) !== undefined &&
      (!hasPoints.has(id) || (xp.length > 0 && hasPoints.get(id) === false)),
  );
}

/** Añade al historial local lo que se hizo en otro dispositivo. */
export function addRemote(
  database: ExperienceDatabase,
  missing: readonly RemoteActivity[],
  scores: readonly ActivityScore[],
  now: Date,
): ExperienceDatabase {
  const byId = new Map(scores.map((score) => [score.serverId, score]));
  const entries = missing.map((item): HistoryEntry => {
    const score = byId.get(item.serverId);
    return {
      ...item,
      correct: score?.correct ?? 0,
      close: score?.close ?? 0,
      corrected: score?.corrected ?? 0,
    };
  });
  const rest = withoutActivities(database, new Set(missing.map(({ id }) => id)));
  return mergeDatabases(rest, historyOf(entries, now), now);
}

const earliest = (a: string | null, b: string) => (a === null || b < a ? b : a);

/** El progreso de la ruta que se deduce del historial de actividades. */
export function progressFromHistory(database: ExperienceDatabase): ProgressMap {
  const codes = new Map(database.T_Actividad.map((row) => [row.Id, row.Codigo]));
  const firstTime = firstTimeIds(database);
  const map: ProgressMap = {};
  const firstTimes = new Map<ModuleId, string>();
  for (const row of database.T_ActividadRealizada) {
    const ref = activityRefByCode(codes.get(row.IdActividad) ?? '');
    if (ref === undefined || ref.type === 'round') continue;
    const at = row.FechaRealizacion;
    const current = map[ref.module] ?? EMPTY_PROGRESS;
    if (ref.type === 'theory') {
      map[ref.module] = {
        ...current,
        theoryCompleted: true,
        theoryCompletedAt: earliest(current.theoryCompletedAt, at),
      };
      continue;
    }
    const completed = firstTime.has(row.Id);
    const next: ModuleProgress = {
      ...current,
      attempts: current.attempts + (row.EsReintento ? 0 : 1),
    };
    if (ref.set === null) {
      const score = row.EsReintento || row.TotalAcierto === 0 ? null : row.TotalAcierto;
      map[ref.module] = {
        ...next,
        lastScore: score ?? next.lastScore,
        bestScore: score === null ? next.bestScore : Math.max(next.bestScore ?? 0, score),
        practiceCompleted: next.practiceCompleted || completed,
        practiceCompletedAt: completed
          ? earliest(next.practiceCompletedAt, at)
          : next.practiceCompletedAt,
      };
      continue;
    }
    const sets = new Set(next.completedSets ?? []);
    if (completed && ref.set !== 'mixed') {
      sets.add(ref.set);
      firstTimes.set(ref.module, at);
    }
    const lessons = practiceLessons(ref.module);
    const all = lessons.every(({ id }) => sets.has(id));
    map[ref.module] = {
      ...next,
      completedSets: [...sets],
      practiceCompleted: all,
      practiceCompletedAt:
        next.practiceCompletedAt ?? (all ? (firstTimes.get(ref.module) ?? at) : null),
    };
  }
  return map;
}

/** Las actividades con las que algo se completó por primera vez (también con 0 puntos). */
function firstTimeIds(database: ExperienceDatabase): ReadonlySet<number> {
  const concept = database.T_ExperienciaConcepto.find((row) => row.Codigo === 'PrimeraVez')?.Id;
  return new Set(
    database.T_Experiencia.filter((row) => row.IdExperienciaConcepto === concept).map(
      (row) => row.IdActividadRealizada,
    ),
  );
}

/**
 * Lo completado en la ruta antes de que existiera la experiencia no está en el
 * historial, que es lo que viaja a la cuenta. Se añade como hecho, con 0 puntos.
 * Devuelve la misma base si no falta nada.
 */
export function backfillHistory(
  database: ExperienceDatabase,
  progress: ProgressMap,
  newId: () => string,
  now: Date,
): ExperienceDatabase {
  const known = progressFromHistory(database);
  const entries: HistoryEntry[] = [];
  const add = (ref: ActivityRef, at: string | null) =>
    entries.push({
      id: newId(),
      activity: activityCode(ref),
      isReview: false,
      total: 0,
      correct: 0,
      close: 0,
      corrected: 0,
      durationMs: 0,
      endedAt: at ?? now.toISOString(),
      xp: [{ concept: 'PrimeraVez', points: 0 }],
    });

  for (const { id: module } of LESSON_MODULES) {
    const local = progressOf(progress, module);
    const recorded = progressOf(known, module);
    if (local.theoryCompleted && !recorded.theoryCompleted) {
      add({ type: 'theory', module }, local.theoryCompletedAt);
    }
    const lessons = practiceLessons(module);
    for (const { id: set } of lessons) {
      if (isSetCompleted(local, set) && !isSetCompleted(recorded, set)) {
        add({ type: 'practice', module, set }, local.practiceCompletedAt);
      }
    }
    if (
      lessons.length === 0 &&
      hasPractice(module) &&
      local.practiceCompleted &&
      !recorded.practiceCompleted
    ) {
      add({ type: 'practice', module, set: null }, local.practiceCompletedAt);
    }
  }
  return entries.length === 0 ? database : mergeDatabases(database, historyOf(entries, now), now);
}
