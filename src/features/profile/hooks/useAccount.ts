import { useEffect } from 'react';

import type { AccountResult, Profile, ProfileDetails } from '@/domain/account';
import { accountService } from '@/infrastructure/supabase/accountService';
import { useAccountStore } from '@/shared/account';

/** Trae el perfil y lo deja guardado: desde aquí la app sabe que hay sesión. */
async function enter(): Promise<AccountResult> {
  const loaded = await accountService.loadProfile();
  if (!loaded.ok) return loaded;
  useAccountStore.setState({
    profile: loaded.value,
    pendingEmail: null,
    progressOfferAnswered: false,
  });
  return { ok: true, value: null };
}

/** Lo que las pantallas de la cuenta pueden hacer. */
export const account = {
  register: accountService.register.bind(accountService),
  resendCode: accountService.resendCode.bind(accountService),
  sendRecoveryCode: accountService.sendRecoveryCode.bind(accountService),
  resetPassword: accountService.resetPassword.bind(accountService),

  async signIn(identifier: string, password: string): Promise<AccountResult> {
    const result = await accountService.signIn(identifier, password);
    return result.ok ? enter() : result;
  },

  async confirmEmail(email: string, code: string): Promise<AccountResult> {
    const result = await accountService.confirmEmail(email, code);
    return result.ok ? enter() : result;
  },

  /** Guarda el perfil; el nombre de usuario, solo si cambió. */
  async saveProfile(
    current: Profile,
    username: string,
    details: ProfileDetails,
  ): Promise<AccountResult> {
    const { setProfile } = useAccountStore.getState();
    if (username !== current.username) {
      const renamed = await accountService.changeUsername(username);
      if (!renamed.ok) return renamed;
      setProfile({ ...current, username });
    }
    const saved = await accountService.saveDetails(details);
    if (saved.ok) setProfile({ ...current, username, ...details });
    return saved;
  },
};

/** El perfil guardado, puesto al día en segundo plano al abrir la pantalla. */
export function useProfile(): Profile | null {
  const profile = useAccountStore((state) => state.profile);
  const userId = profile?.userId;

  useEffect(() => {
    if (userId === undefined) return;
    accountService
      .loadProfile()
      .then((result) => {
        const { profile: current, setProfile } = useAccountStore.getState();
        // Pudo cerrar sesión mientras llegaba la respuesta.
        if (current?.userId !== userId) return;
        if (result.ok) setProfile(result.value);
        else if (result.problem === 'session-ended') setProfile(null);
      })
      .catch(() => undefined);
  }, [userId]);

  return profile;
}
