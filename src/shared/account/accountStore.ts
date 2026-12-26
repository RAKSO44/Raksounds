import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import type { Profile } from '@/domain/account';
import { mmkvStorage } from '@/shared/storage';

interface AccountState {
  /**
   * El perfil de quien inició sesión, o `null`. Es una copia del servidor para
   * que la app lo muestre también sin internet.
   */
  profile: Profile | null;
  /** Correo registrado al que le falta el código: permite seguir otro día. */
  pendingEmail: string | null;
  setProfile: (profile: Profile | null) => void;
  setPendingEmail: (email: string | null) => void;
}

export const useAccountStore = create<AccountState>()(
  persist(
    (set) => ({
      profile: null,
      pendingEmail: null,
      setProfile: (profile) => set({ profile }),
      setPendingEmail: (pendingEmail) => set({ pendingEmail }),
    }),
    {
      name: 'account',
      storage: createJSONStorage(() => mmkvStorage),
      partialize: ({ profile, pendingEmail }) => ({ profile, pendingEmail }),
    },
  ),
);
