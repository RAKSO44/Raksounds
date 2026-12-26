import { idByCode, seedCatalogs } from './catalogs';
import { insertRow } from './insertRow';
import { ActividadRealizadaRow, ExperienceDatabase } from './tables';

interface Source {
  readonly database: ExperienceDatabase;
  readonly done: ActividadRealizadaRow;
}

/** `Codigo` de una fila de catálogo: el Id puede ser otro en cada base. */
function codeOf(rows: readonly { Id: number; Codigo: string }[], id: number): string {
  const row = rows.find((item) => item.Id === id);
  if (row === undefined) throw new Error(`Catálogo: no existe el Id ${id}`);
  return row.Codigo;
}

/**
 * Une dos historiales (el de la cuenta y el hecho sin ella) en orden de fecha,
 * que es el que usan las reglas de XP. Una actividad que esté en los dos entra
 * una vez. Los puntos se respetan tal como se ganaron, también la "primera vez"
 * de algo completado en ambos: unir nunca resta.
 */
export function mergeDatabases(
  target: ExperienceDatabase,
  added: ExperienceDatabase,
  now: Date,
): ExperienceDatabase {
  const seen = new Set<string>();
  const sources = [target, added]
    .flatMap((database) =>
      database.T_ActividadRealizada.map((done): Source => ({ database, done })),
    )
    .filter(({ done }) => {
      if (seen.has(done.IdentificadorLocal)) return false;
      seen.add(done.IdentificadorLocal);
      return true;
    })
    .sort((a, b) => a.done.FechaRealizacion.localeCompare(b.done.FechaRealizacion));

  let merged: ExperienceDatabase = {
    ...seedCatalogs(target, now.toISOString()),
    T_ActividadRealizada: [],
    T_Experiencia: [],
  };
  for (const { database, done } of sources) {
    const activity = codeOf(database.T_Actividad, done.IdActividad);
    const inserted = insertRow(
      merged,
      'T_ActividadRealizada',
      {
        IdentificadorLocal: done.IdentificadorLocal,
        IdActividad: idByCode(merged, 'T_Actividad', activity),
        EsReintento: done.EsReintento,
        TotalEjercicio: done.TotalEjercicio,
        TotalAcierto: done.TotalAcierto,
        TotalCasi: done.TotalCasi,
        TotalCorregido: done.TotalCorregido,
        DuracionMs: done.DuracionMs,
        FechaRealizacion: done.FechaRealizacion,
        FechaLocal: done.FechaLocal,
      },
      done.FechaCreacion,
    );
    merged = inserted.database;
    for (const row of database.T_Experiencia) {
      if (row.IdActividadRealizada !== done.Id) continue;
      const concept = codeOf(database.T_ExperienciaConcepto, row.IdExperienciaConcepto);
      merged = insertRow(
        merged,
        'T_Experiencia',
        {
          IdActividadRealizada: inserted.id,
          IdExperienciaConcepto: idByCode(merged, 'T_ExperienciaConcepto', concept),
          Puntos: row.Puntos,
        },
        row.FechaCreacion,
      ).database;
    }
  }
  return merged;
}
