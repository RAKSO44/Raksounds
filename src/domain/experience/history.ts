import { activityRefByCode, idByCode, seedCatalogs } from './catalogs';
import { insertRow } from './insertRow';
import { localDay } from './recordActivity';
import { EMPTY_DATABASE, ExperienceDatabase } from './tables';

/** Una actividad terminada que no se registró aquí: viene de la cuenta o de antes. */
export interface HistoryEntry {
  readonly id: string;
  /** `T_Actividad.Codigo`. */
  readonly activity: string;
  readonly isReview: boolean;
  readonly total: number;
  readonly correct: number;
  readonly close: number;
  readonly corrected: number;
  readonly durationMs: number;
  readonly endedAt: string;
  readonly xp: readonly { readonly concept: string; readonly points: number }[];
}

/** Una base solo con esas actividades, para unirla a otra (`mergeDatabases`). */
export function historyOf(entries: readonly HistoryEntry[], now: Date): ExperienceDatabase {
  let database = seedCatalogs(EMPTY_DATABASE, now.toISOString());
  for (const entry of entries) {
    if (activityRefByCode(entry.activity) === undefined) continue;
    const done = insertRow(
      database,
      'T_ActividadRealizada',
      {
        IdentificadorLocal: entry.id,
        IdActividad: idByCode(database, 'T_Actividad', entry.activity),
        EsReintento: entry.isReview,
        TotalEjercicio: entry.total,
        TotalAcierto: entry.correct,
        TotalCasi: entry.close,
        TotalCorregido: entry.corrected,
        DuracionMs: entry.durationMs,
        // El servidor escribe la fecha de otra forma ("+00:00"): aquí se comparan como texto.
        FechaRealizacion: new Date(entry.endedAt).toISOString(),
        FechaLocal: localDay(new Date(entry.endedAt)),
      },
      now.toISOString(),
    );
    database = done.database;
    for (const { concept, points } of entry.xp) {
      if (!database.T_ExperienciaConcepto.some((row) => row.Codigo === concept)) continue;
      database = insertRow(
        database,
        'T_Experiencia',
        {
          IdActividadRealizada: done.id,
          IdExperienciaConcepto: idByCode(database, 'T_ExperienciaConcepto', concept),
          Puntos: points,
        },
        now.toISOString(),
      ).database;
    }
  }
  return database;
}

/** La base sin esas actividades ni sus puntos. */
export function withoutActivities(
  database: ExperienceDatabase,
  localIds: ReadonlySet<string>,
): ExperienceDatabase {
  const kept = database.T_ActividadRealizada.filter((row) => !localIds.has(row.IdentificadorLocal));
  if (kept.length === database.T_ActividadRealizada.length) return database;
  const ids = new Set(kept.map((row) => row.Id));
  return {
    ...database,
    T_ActividadRealizada: kept,
    T_Experiencia: database.T_Experiencia.filter((row) => ids.has(row.IdActividadRealizada)),
  };
}
