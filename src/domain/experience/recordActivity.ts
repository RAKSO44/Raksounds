import { ActivityRef, XpAward } from './activity';
import { activityCode, idByCode, seedCatalogs } from './catalogs';
import { insertRow } from './insertRow';
import { AttemptScore, xpForAttempt, xpForRetry } from './rules';
import { ActividadRealizadaRow, ExperienceDatabase } from './tables';

export interface ActivityResult extends AttemptScore {
  readonly durationMs: number;
  /**
   * Solo en "Repasar fallos": si, sumando lo recuperado, la práctica queda
   * completada, y cuántos fallos sin corregir se resolvieron. Los demás campos
   * son los del repaso.
   */
  readonly retry?: { readonly passed: boolean; readonly recovered: number };
}

/** Lo que no puede salir del dominio: el reloj y el identificador al azar. */
export interface RecordContext {
  readonly localId: string;
  readonly now: Date;
}

const pad = (value: number) => String(value).padStart(2, '0');

/** El día en el reloj del usuario, yyyy-mm-dd. */
export function localDay(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** UUID v4 a partir de una fuente de azar. */
export function createLocalId(random: () => number): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (slot) => {
    const digit = Math.floor(random() * 16);
    return (slot === 'x' ? digit : (digit % 4) + 8).toString(16);
  });
}

/** Puntos cobrados por unos conceptos en unas realizaciones. */
function paidPoints(
  database: ExperienceDatabase,
  done: readonly ActividadRealizadaRow[],
  concepts: readonly XpAward['concept'][],
): number {
  const doneIds = new Set(done.map((row) => row.Id));
  const conceptIds = concepts.map((code) => idByCode(database, 'T_ExperienciaConcepto', code));
  return database.T_Experiencia.filter(
    (row) =>
      doneIds.has(row.IdActividadRealizada) && conceptIds.includes(row.IdExperienciaConcepto),
  ).reduce((sum, row) => sum + row.Puntos, 0);
}

function awardsFor(
  database: ExperienceDatabase,
  ref: ActivityRef,
  result: ActivityResult,
  previous: readonly ActividadRealizadaRow[],
): XpAward[] {
  const firstTimePaid = paidPoints(database, previous, ['PrimeraVez']) > 0;
  if (result.retry === undefined) return xpForAttempt(ref, result, firstTimePaid);

  // El intento que se continúa: desde la última vez que se empezó de cero.
  const start = Math.max(
    0,
    previous.findLastIndex((row) => !row.EsReintento),
  );
  return xpForRetry({
    recovered: result.retry.recovered,
    // La mixta no se completa: no tiene primera vez.
    passed: result.retry.passed && !(ref.type === 'practice' && ref.set === 'mixed'),
    wasReview: paidPoints(database, previous.slice(0, start), ['PrimeraVez']) > 0,
    firstTimePaid,
    bonusPaid: paidPoints(database, previous.slice(start), ['Precision', 'Correccion']),
  });
}

/**
 * Registra una actividad terminada y los puntos que da, una fila por concepto.
 * También se guarda si no da puntos (releer una teoría): sirve para saber qué
 * se repasa.
 */
export function recordActivity(
  database: ExperienceDatabase,
  ref: ActivityRef,
  result: ActivityResult,
  { localId, now }: RecordContext,
): ExperienceDatabase {
  const at = now.toISOString();
  const seeded = seedCatalogs(database, at);
  const activityId = idByCode(seeded, 'T_Actividad', activityCode(ref));
  const previous = seeded.T_ActividadRealizada.filter((row) => row.IdActividad === activityId);

  const done = insertRow(
    seeded,
    'T_ActividadRealizada',
    {
      IdentificadorLocal: localId,
      IdActividad: activityId,
      EsReintento: result.retry !== undefined,
      TotalEjercicio: result.total,
      TotalAcierto: result.correct,
      TotalCasi: result.close,
      TotalCorregido: result.corrected,
      DuracionMs: Math.max(0, Math.round(result.durationMs)),
      FechaRealizacion: at,
      FechaLocal: localDay(now),
    },
    at,
  );
  return awardsFor(seeded, ref, result, previous).reduce(
    (current, award) =>
      insertRow(
        current,
        'T_Experiencia',
        {
          IdActividadRealizada: done.id,
          IdExperienciaConcepto: idByCode(current, 'T_ExperienciaConcepto', award.concept),
          Puntos: award.points,
        },
        at,
      ).database,
    done.database,
  );
}
