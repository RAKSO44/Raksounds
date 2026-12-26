import { FunctionsFetchError, isAuthRetryableFetchError } from '@supabase/supabase-js';

import type { AccountProblem, AccountResult } from '@/domain/account';
import type {
  ActivityScore,
  IProgressSyncService,
  RemoteActivity,
  UploadBatch,
} from '@/domain/sync';

import type { ApiClient } from './client';

/** Lo que responde la Edge Function `sync` (`supabase/functions/sync/handler.ts`). */
interface UploadReply {
  readonly rejected: readonly string[];
}
interface DownloadReply {
  readonly activities: readonly Omit<RemoteActivity, 'xp'>[];
  readonly xp: readonly {
    readonly serverId: number;
    readonly concept: string;
    readonly points: number;
  }[];
  /** Quedan más páginas. */
  readonly more: boolean;
}
interface ScoresReply {
  readonly scores: readonly ActivityScore[];
}
type Reply<T> =
  ({ readonly ok: true } & T) | { readonly ok: false; readonly problem: AccountProblem };

export class SupabaseProgressSyncService implements IProgressSyncService {
  constructor(private readonly client: () => ApiClient) {}

  async upload(batch: UploadBatch): Promise<AccountResult<readonly string[]>> {
    const reply = await this.call<UploadReply>({ action: 'upload', ...batch });
    return reply.ok ? { ok: true, value: reply.rejected } : reply;
  }

  async download(): Promise<AccountResult<readonly RemoteActivity[]>> {
    const activities: Omit<RemoteActivity, 'xp'>[] = [];
    const points = new Map<number, { concept: string; points: number }[]>();
    for (let page = 1, more = true; more; page++) {
      const reply = await this.call<DownloadReply>({ action: 'download', page });
      if (!reply.ok) return reply;
      activities.push(...reply.activities);
      for (const { serverId, concept, points: amount } of reply.xp) {
        points.set(serverId, [...(points.get(serverId) ?? []), { concept, points: amount }]);
      }
      more = reply.more;
    }
    return {
      ok: true,
      value: activities.map((item) => ({ ...item, xp: points.get(item.serverId) ?? [] })),
    };
  }

  async scores(serverIds: readonly number[]): Promise<AccountResult<readonly ActivityScore[]>> {
    const reply = await this.call<ScoresReply>({ action: 'scores', ids: serverIds });
    return reply.ok ? { ok: true, value: reply.scores } : reply;
  }

  private async call<T>(body: Record<string, unknown>): Promise<Reply<T>> {
    const { data: auth, error: authError } = await this.client().auth.getSession();
    if (auth.session === null) {
      const offline = authError !== null && isAuthRetryableFetchError(authError);
      return { ok: false, problem: offline ? 'offline' : 'session-ended' };
    }
    const { data, error } = await this.client().functions.invoke<Reply<T>>('sync', { body });
    if (error instanceof FunctionsFetchError) return { ok: false, problem: 'offline' };
    if (error !== null || data === null) return { ok: false, problem: 'service' };
    return data;
  }
}
