import { useEffect } from 'react';

import { progressSyncService } from '@/infrastructure/supabase/progressSyncService';
import { startProgressSync } from '@/shared/sync';

/** Mantiene el progreso de la cuenta al día. Se monta una vez, en la raíz. */
export function useProgressSync(): void {
  useEffect(() => startProgressSync(progressSyncService), []);
}
