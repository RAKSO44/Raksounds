import type { AccountProblem, AccountResult } from '@/domain/account';
import { createLocalId } from '@/domain/experience';
import { mergeProgress, readyLevels } from '@/domain/lessons';
import {
  ActivityScore,
  addRemote,
  backfillHistory,
  IProgressSyncService,
  missingActivities,
  planUpload,
  progressFromHistory,
  UploadBatch,
  UploadPlan,
} from '@/domain/sync';
import { currentOwner, dropDrawer } from '@/shared/account';
import { markXpSeen, useExperienceStore } from '@/shared/experience';
import { useLessonProgressStore, usePracticeGuideStore } from '@/shared/lesson-progress';
import { deviceInfo, discardUsage, dropUsage, openActivityIds, storedUsage } from '@/shared/usage';

import { markUploaded, useSyncStore } from './syncStore';

/** Actividades por consulta de aciertos: con sus respuestas caben en una página. */
const SCORES_PER_CALL = 100;

export type SyncOutcome = 'done' | AccountProblem;

interface SyncOptions {
  /** Traer también lo hecho en otros dispositivos. */
  readonly download?: boolean;
  /** Antes de cerrar la sesión: sube hasta lo que se acaba de abandonar. */
  readonly closing?: boolean;
}

function pendingUpload(closing: boolean): UploadPlan {
  return planUpload(
    {
      sessions: storedUsage('session'),
      activities: storedUsage('activity'),
      scales: storedUsage('scale'),
      database: useExperienceStore.getState().database,
      uploaded: useSyncStore.getState().uploaded,
    },
    { device: deviceInfo(), open: openActivityIds(), now: new Date(), closing },
  );
}

/** ¿Queda algo practicado que la cuenta todavía no tiene? */
export function hasPendingPractice(): boolean {
  return pendingUpload(true).hasPractice;
}

/** Lo aceptado deja de estar pendiente. `owner`: de quién era al enviarlo. */
function settle(batch: UploadBatch, rejected: readonly string[], owner: string): void {
  const failed = new Set(rejected);
  const saved = <T extends { id: string }>(items: readonly T[]) =>
    items.filter(({ id }) => !failed.has(id));
  if (currentOwner() === owner) markUploaded(saved(batch.activities).map(({ id }) => id));
  const raw = new Map(storedUsageOf(owner).map((record) => [record.id, record]));
  for (const { id } of saved(batch.activities)) {
    const record = raw.get(id);
    if (record !== undefined) discardUsage('activity', record, owner);
  }
  saved(batch.scales).forEach((record) => discardUsage('scale', record, owner));
  saved(batch.sessions).forEach((record) => discardUsage('session', record, owner));
}

const storedUsageOf = (owner: string) => (currentOwner() === owner ? storedUsage('activity') : []);

async function upload(
  service: IProgressSyncService,
  owner: string,
  closing: boolean,
  withSessions: boolean,
): Promise<SyncOutcome> {
  const { batches, hasPractice } = pendingUpload(closing);
  // La sesión en curso siempre está pendiente: sola, no merece una petición.
  if (!hasPractice && !withSessions) return 'done';
  for (const batch of batches) {
    const sent = await service.upload(batch);
    if (!sent.ok) return sent.problem;
    settle(batch, sent.value, owner);
  }
  return 'done';
}

async function scoresOf(
  service: IProgressSyncService,
  ids: readonly number[],
): Promise<AccountResult<readonly ActivityScore[]>> {
  const scores: ActivityScore[] = [];
  for (let from = 0; from < ids.length; from += SCORES_PER_CALL) {
    const page = await service.scores(ids.slice(from, from + SCORES_PER_CALL));
    if (!page.ok) return page;
    scores.push(...page.value);
  }
  return { ok: true, value: scores };
}

async function download(service: IProgressSyncService, owner: string): Promise<SyncOutcome> {
  const remote = await service.download();
  if (!remote.ok) return remote.problem;
  if (currentOwner() !== owner) return 'done';
  const wanted = missingActivities(useExperienceStore.getState().database, remote.value);
  const scores = await scoresOf(
    service,
    wanted.filter(({ total }) => total > 0).map(({ serverId }) => serverId),
  );
  if (!scores.ok) return scores.problem;
  // Pudo cerrar sesión, o practicar, mientras llegaba la respuesta.
  if (currentOwner() !== owner) return 'done';

  const { database } = useExperienceStore.getState();
  const missing = missingActivities(database, remote.value);
  markUploaded(remote.value.filter(({ status }) => status === 'Terminada').map(({ id }) => id));
  if (missing.length === 0) return 'done';
  const merged = addRemote(database, missing, scores.value, new Date());
  useExperienceStore.setState({ database: merged });
  useLessonProgressStore.setState(({ modules }) => ({
    modules: mergeProgress(modules, progressFromHistory(merged), Math.max),
  }));
  // Se ganó y se avisó en el otro dispositivo: aquí no se celebra otra vez.
  markXpSeen();
  usePracticeGuideStore.getState().announce(readyLevels(useLessonProgressStore.getState().modules));
  return 'done';
}

async function run(service: IProgressSyncService, options: SyncOptions): Promise<SyncOutcome> {
  const owner = currentOwner();
  if (owner === null) return 'done';
  const { database } = useExperienceStore.getState();
  const complete = backfillHistory(
    database,
    useLessonProgressStore.getState().modules,
    () => createLocalId(Math.random),
    new Date(),
  );
  if (complete !== database) useExperienceStore.setState({ database: complete });

  const { closing = false, download: wantsDownload = false } = options;
  const sent = await upload(service, owner, closing, closing || wantsDownload);
  if (sent !== 'done' || !wantsDownload || currentOwner() !== owner) return sent;
  return download(service, owner);
}

let last: Promise<unknown> = Promise.resolve();

/** Pone al día la cuenta. De una en una: dos a la vez enviarían lo mismo. */
export function syncProgress(
  service: IProgressSyncService,
  options: SyncOptions = {},
): Promise<SyncOutcome> {
  const next = last.then(() => run(service, options)).catch((): SyncOutcome => 'service');
  last = next;
  return next;
}

/** Borra del dispositivo lo de una cuenta que ya está entero en el servidor. */
export function dropAccountData(owner: string): void {
  dropDrawer(owner);
  dropUsage(owner);
}
