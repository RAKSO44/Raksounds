import { AppState } from 'react-native';

import { IProgressSyncService } from '@/domain/sync';
import { currentOwner, onOwnerChange } from '@/shared/account';
import { useExperienceStore } from '@/shared/experience';

import { syncProgress } from './syncProgress';

/** Tras terminar una actividad, un respiro: primero se ve el resultado. */
const AFTER_ACTIVITY_MS = 2_000;
/** Lo hecho en otro dispositivo se busca al abrir la app y, si sigue abierta, cada hora. */
const DOWNLOAD_EVERY_MS = 60 * 60_000;
const FIRST_RETRY_MS = 30_000;
const MAX_RETRY_MS = 15 * 60_000;

/**
 * Mantiene la cuenta al día mientras la app está abierta. Sin conexión no hace
 * falta detectarla: se intenta, y si falla se repite cada vez más espaciado o al
 * volver a la app. Devuelve cómo pararlo.
 */
export function startProgressSync(service: IProgressSyncService): () => void {
  let timer: ReturnType<typeof setTimeout> | undefined;
  let stopped = false;
  let failures = 0;
  let downloadedAt = -Infinity;

  const schedule = (ms: number) => {
    clearTimeout(timer);
    timer = setTimeout(() => void sync(), ms);
  };
  const sync = async () => {
    const owner = currentOwner();
    if (owner === null) return;
    const download = Date.now() - downloadedAt >= DOWNLOAD_EVERY_MS;
    const outcome = await syncProgress(service, { download });
    if (stopped || currentOwner() !== owner) return;
    if (outcome === 'done') {
      failures = 0;
      if (download) downloadedAt = Date.now();
    } else if (outcome !== 'session-ended') {
      schedule(Math.min(FIRST_RETRY_MS * 2 ** failures, MAX_RETRY_MS));
      failures += 1;
    }
  };

  const stops = [
    onOwnerChange(() => {
      failures = 0;
      downloadedAt = -Infinity;
      schedule(0);
    }),
    useExperienceStore.subscribe((state, previous) => {
      if (state.database !== previous.database) schedule(AFTER_ACTIVITY_MS);
    }),
  ];
  const subscription = AppState.addEventListener('change', (state) => {
    if (state === 'active') schedule(0);
  });
  schedule(0);

  return () => {
    stopped = true;
    clearTimeout(timer);
    stops.forEach((stop) => stop());
    subscription.remove();
  };
}
