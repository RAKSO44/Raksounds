import { XpAward, XpConcept } from './activity';
import { ExperienceDatabase } from './tables';

/** Lecturas de la base: nada de esto se guarda, siempre se calcula. */

export function totalXp(database: ExperienceDatabase): number {
  return database.T_Experiencia.reduce((sum, row) => sum + row.Puntos, 0);
}

/** Lo que dio una actividad, por concepto. Vacío si no existe o no dio puntos. */
export function xpOfActivity(database: ExperienceDatabase, localId: string): XpAward[] {
  const done = database.T_ActividadRealizada.find((row) => row.IdentificadorLocal === localId);
  if (done === undefined) return [];
  return database.T_Experiencia.filter((row) => row.IdActividadRealizada === done.Id).map(
    (row) => ({
      // Los códigos de este catálogo se siembran desde el propio tipo XpConcept.
      concept: database.T_ExperienciaConcepto.find((item) => item.Id === row.IdExperienciaConcepto)
        ?.Codigo as XpConcept,
      points: row.Puntos,
    }),
  );
}

export interface GroupExperience {
  /** `T_Seccion.Codigo`. */
  readonly section: string;
  /** `T_ActividadGrupo.Codigo`: un módulo o un tipo de ejercicio. */
  readonly group: string;
  readonly points: number;
  readonly timesDone: number;
  /** Último día (yyyy-mm-dd) en que se hizo algo del grupo; `null` = nunca. */
  readonly lastDay: string | null;
}

/** De dónde viene la experiencia: un renglón por módulo y por tipo de ejercicio. */
export function xpByGroup(database: ExperienceDatabase): GroupExperience[] {
  const pointsByDone = new Map<number, number>();
  for (const row of database.T_Experiencia) {
    const sum = pointsByDone.get(row.IdActividadRealizada) ?? 0;
    pointsByDone.set(row.IdActividadRealizada, sum + row.Puntos);
  }
  return database.T_ActividadGrupo.map((group) => {
    const activities = new Set(
      database.T_Actividad.filter((row) => row.IdActividadGrupo === group.Id).map((row) => row.Id),
    );
    const done = database.T_ActividadRealizada.filter((row) => activities.has(row.IdActividad));
    return {
      section: database.T_Seccion.find((row) => row.Id === group.IdSeccion)?.Codigo ?? '',
      group: group.Codigo,
      points: done.reduce((sum, row) => sum + (pointsByDone.get(row.Id) ?? 0), 0),
      timesDone: done.length,
      lastDay: done.at(-1)?.FechaLocal ?? null,
    };
  });
}
