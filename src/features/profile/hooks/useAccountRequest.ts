import { useState } from 'react';

import type { AccountResult } from '@/domain/account';
import { useAccountStore } from '@/shared/account';

export type AccountFailure = Extract<AccountResult, { ok: false }>;

/** Una petición a la cuenta: si está en curso y qué salió mal en la última. */
export function useAccountRequest() {
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState<AccountFailure | null>(null);

  const run = async <T>(request: () => Promise<AccountResult<T>>): Promise<AccountResult<T>> => {
    setBusy(true);
    setFailure(null);
    const result = await request().catch(() => ({ ok: false, problem: 'service' }) as const);
    setBusy(false);
    if (!result.ok) {
      setFailure(result);
      if (result.problem === 'session-ended') useAccountStore.getState().setProfile(null);
    }
    return result;
  };

  return { busy, failure, run };
}
