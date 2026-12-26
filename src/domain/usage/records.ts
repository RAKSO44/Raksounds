import { AnswerDetail, SkillCode } from './answers';
import { NoteCode, ScaleCode } from './codes';

/**
 * Lo que se guarda del uso de la app, tal como se subirá: cada registro es una
 * fila de `uso` o `progreso` con los `Codigo` de sus catálogos (el servidor los
 * convierte en Id). Ver `docs/base-de-datos/metricas-y-uso.md`.
 *
 * Aquí no hay totales ni porcentajes: se calculan de estos registros.
 */

export type PlatformCode = 'Android' | 'Ios' | 'Web';

/** `uso.T_Sesion`: un tramo con la app en pantalla. */
export interface SessionRecord {
  readonly id: string;
  readonly platform: PlatformCode;
  readonly appVersion: string;
  /** "America/Lima": con ella se sabe el día y la hora del usuario. */
  readonly timeZone: string;
  readonly startedAt: string;
  /** Último momento en que se supo que seguía en pantalla. */
  readonly lastSeenAt: string;
}

export type ActivityStatus = 'Terminada' | 'Abandonada';
export type AnswerResult = 'Correcto' | 'Casi' | 'Incorrecto';

/** `progreso.T_Respuesta` y su detalle: una vez que se respondió, reintentos incluidos. */
export interface AnswerLog {
  readonly skill: SkillCode;
  /** Lugar en la tanda, desde 1; en un repaso, el que tenía en el intento original. */
  readonly position: number;
  /** 1 la primera respuesta; 2 en adelante, los reintentos. */
  readonly attempt: number;
  readonly result: AnswerResult;
  readonly durationMs: number;
  readonly replays: number;
  readonly detail: AnswerDetail;
}

/**
 * `progreso.T_ActividadRealizada`. Nace `Abandonada` y pasa a `Terminada` al
 * llegar al final: si el sistema cierra la app a mitad, lo guardado ya es verdad.
 */
export interface ActivityRecord {
  /** El mismo UUID que su fila de experiencia, si la terminó. */
  readonly id: string;
  readonly sessionId: string;
  /** `T_Actividad.Codigo`. */
  readonly activity: string;
  readonly status: ActivityStatus;
  readonly isReview: boolean;
  readonly total: number;
  readonly seed: number;
  /** Tiempo activo: no cuenta lo que la app estuvo en segundo plano. */
  readonly durationMs: number;
  readonly startedAt: string;
  readonly endedAt: string;
  readonly answers: readonly AnswerLog[];
}

/** `uso.T_EscalaPracticada`: una escala que se tocó en la Librería. */
export interface ScaleRecord {
  readonly id: string;
  readonly sessionId: string;
  readonly scale: ScaleCode;
  readonly root: NoteCode;
  readonly notes: number;
  readonly durationMs: number;
  readonly startedAt: string;
}
