import type { AccountResult } from '../account';
import type { XpAward } from '../experience';
import type { ActivityRecord, ScaleRecord, SessionRecord } from '../usage';

/** Una actividad con los puntos que dio: suben juntas. */
export interface UploadActivity extends ActivityRecord {
  readonly xp: readonly XpAward[];
}

/** Lo que se envía de una vez. Cada fila lleva su UUID: repetirlo no duplica. */
export interface UploadBatch {
  /** Para la sesión de una actividad que se guardó cuando aún no se medían. */
  readonly device: Pick<SessionRecord, 'platform' | 'appVersion' | 'timeZone'>;
  readonly sessions: readonly SessionRecord[];
  readonly activities: readonly UploadActivity[];
  readonly scales: readonly ScaleRecord[];
}

/** Una actividad que ya está en la cuenta. */
export interface RemoteActivity {
  /** El UUID del dispositivo donde se hizo. */
  readonly id: string;
  readonly serverId: number;
  /** Códigos de catálogo: pueden ser de una versión de la app más nueva. */
  readonly activity: string;
  readonly status: string;
  readonly isReview: boolean;
  readonly total: number;
  readonly durationMs: number;
  readonly endedAt: string;
  readonly xp: readonly { readonly concept: string; readonly points: number }[];
}

export interface ActivityScore {
  readonly serverId: number;
  readonly correct: number;
  readonly close: number;
  readonly corrected: number;
}

/** El progreso en el servidor. */
export interface IProgressSyncService {
  /** `rejected`: los UUID que el servidor no pudo guardar. */
  upload(batch: UploadBatch): Promise<AccountResult<readonly string[]>>;
  /** Todas las actividades de la cuenta, sin sus respuestas. */
  download(): Promise<AccountResult<readonly RemoteActivity[]>>;
  /** Los aciertos de unas actividades. Falta la que subió sin respuestas. */
  scores(serverIds: readonly number[]): Promise<AccountResult<readonly ActivityScore[]>>;
}
