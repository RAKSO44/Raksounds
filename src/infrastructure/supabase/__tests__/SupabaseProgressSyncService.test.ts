import { FunctionsFetchError } from '@supabase/supabase-js';

import type { ApiClient } from '../client';
import { SupabaseProgressSyncService } from '../SupabaseProgressSyncService';

function setup(session: unknown = { user: { id: 'ana-id' } }) {
  const client = {
    auth: { getSession: jest.fn(async () => ({ data: { session }, error: null })) },
    functions: { invoke: jest.fn() },
  };
  // Solo se simula lo que el servicio usa del cliente.
  return {
    client,
    service: new SupabaseProgressSyncService(() => client as unknown as ApiClient),
  };
}

it('junta todas las páginas y pone a cada actividad sus puntos, aunque estén en otra', async () => {
  const { client, service } = setup();
  const reply = (data: unknown) =>
    client.functions.invoke.mockResolvedValueOnce({ data, error: null });
  reply({ ok: true, more: true, activities: [{ id: 'a', serverId: 1 }], xp: [] });
  reply({
    ok: true,
    more: false,
    activities: [{ id: 'b', serverId: 2 }],
    xp: [{ serverId: 1, concept: 'Base', points: 5 }],
  });
  expect(await service.download()).toEqual({
    ok: true,
    value: [
      { id: 'a', serverId: 1, xp: [{ concept: 'Base', points: 5 }] },
      { id: 'b', serverId: 2, xp: [] },
    ],
  });
  expect(client.functions.invoke).toHaveBeenLastCalledWith('sync', {
    body: { action: 'download', page: 2 },
  });
});

it('distingue estar sin internet de no tener sesión', async () => {
  const offline = setup();
  offline.client.functions.invoke.mockResolvedValue({
    data: null,
    error: new FunctionsFetchError({}),
  });
  expect(await offline.service.scores([1])).toEqual({ ok: false, problem: 'offline' });

  const ended = setup(null);
  expect(await ended.service.scores([1])).toEqual({ ok: false, problem: 'session-ended' });
  expect(ended.client.functions.invoke).not.toHaveBeenCalled();
});
