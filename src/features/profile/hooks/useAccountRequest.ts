import { useState } from 'react';

import type { AccountResult } from '@/domain/account';
import { useAccountStore } from '@/shared/account';

export type AccountFailure = Extract<AccountResult, { ok: false }>;

/** Qué botón la pidió: el principal o el de "Enviar otro código". */
type RequestSource = 'main' | 'resend';

/** Una petición a la cuenta: cuál está en curso y qué salió mal en la última. */
export function useAccountRequest() {
  const [running, setRunning] = useState<RequestSource | null>(null);
  const [failure, setFailure] = useState<AccountFailure | null>(null);

  const run = async <T>(
    request: () => Promise<AccountResult<T>>,
    source: RequestSource = 'main',
  ): Promise<AccountResult<T>> => {
    setRunning(source);
    setFailure(null);
    const result = await request().catch(() => ({ ok: false, problem: 'service' }) as const);
    setRunning(null);
    if (!result.ok) {
      setFailure(result);
      if (result.problem === 'session-ended') useAccountStore.getState().setProfile(null);
    }
    return result;
  };

  return { busy: running !== null, running, failure, run };
}
