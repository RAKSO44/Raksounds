import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { followOwner, mergeOwned, ownedStorage } from '@/shared/account';

interface SyncState {
  /** UUID de las actividades con experiencia que ya están en la cuenta. */
  uploaded: readonly string[];
}

const EMPTY: SyncState = { uploaded: [] };

export const useSyncStore = create<SyncState>()(
  persist((): SyncState => EMPTY, {
    name: 'progress-sync',
    version: 1,
    storage: createJSONStorage(() => ownedStorage),
    merge: mergeOwned(EMPTY),
  }),
);
followOwner(useSyncStore);

export function markUploaded(ids: readonly string[]): void {
  if (ids.length === 0) return;
  useSyncStore.setState(({ uploaded }) => ({ uploaded: [...new Set([...uploaded, ...ids])] }));
}
