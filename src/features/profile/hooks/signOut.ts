import { accountService } from '@/infrastructure/supabase/accountService';
import { progressSyncService } from '@/infrastructure/supabase/progressSyncService';
import { currentOwner, useAccountStore } from '@/shared/account';
import { dropAccountData, hasPendingPractice, syncProgress } from '@/shared/sync';

/** Lo más que se espera a que suba lo pendiente antes de preguntar. */
const UPLOAD_LIMIT_MS = 10_000;

/** Cierra la sesión en este dispositivo. Lo que no subió queda en el cajón de esa cuenta. */
export async function signOut(): Promise<void> {
  // Primero la app: sin internet el servicio reintenta varios segundos antes de
  // borrar la sesión, y nadie debe quedarse esperando para salir.
  useAccountStore.getState().setProfile(null);
  await accountService.signOut().catch(() => undefined);
}

/**
 * Sube lo pendiente y cierra la sesión. `pending`: no se pudo subir todo y la
 * sesión sigue abierta, para que la persona decida.
 */
export async function uploadAndSignOut(): Promise<'signed-out' | 'pending'> {
  const owner = currentOwner();
  let timer: ReturnType<typeof setTimeout> | undefined;
  const limit = new Promise<'limit'>((resolve) => {
    timer = setTimeout(() => resolve('limit'), UPLOAD_LIMIT_MS);
  });
  const outcome = await Promise.race([syncProgress(progressSyncService, { closing: true }), limit]);
  clearTimeout(timer);
  if (hasPendingPractice()) return 'pending';
  // Sin esperar al servidor: la sesión ya está cerrada en la app.
  void signOut();
  // Ya está todo en la cuenta: en el dispositivo no queda nada suyo.
  if (outcome === 'done' && owner !== null) dropAccountData(owner);
  return 'signed-out';
}
