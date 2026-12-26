import { accountService } from '@/infrastructure/supabase/accountService';
import { useAccountStore } from '@/shared/account';

/** Cierra la sesión en este dispositivo. Lo practicado sigue guardado en él. */
export async function signOut(): Promise<void> {
  // Primero la app: sin internet el servicio reintenta varios segundos antes de
  // borrar la sesión, y nadie debe quedarse esperando para salir.
  useAccountStore.getState().setProfile(null);
  await accountService.signOut().catch(() => undefined);
}
