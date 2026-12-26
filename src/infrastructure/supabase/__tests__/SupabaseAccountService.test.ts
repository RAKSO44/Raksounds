import { AuthApiError, AuthRetryableFetchError, FunctionsFetchError } from '@supabase/supabase-js';

import type { ApiClient } from '../client';
import { SupabaseAccountService } from '../SupabaseAccountService';

const SESSION = { user: { id: 'ana-id', email: 'ana@x.com' } };
const ROWS: Record<string, unknown[]> = {
  SP_TPerfil_Obtener: [{ IdPerfil: 1, NombreUsuario: 'ana', Nombre: 'Ana', Apellidos: '' }],
  SP_TUsuarioInstrumento_Obtener: [{ IdUsuarioInstrumento: 1, IdInstrumento: 5 }],
  SP_TInstrumento_Obtener: [
    { IdInstrumento: 1, Codigo: 'Voz' },
    { IdInstrumento: 5, Codigo: 'Bajo' },
  ],
};

function setup() {
  const client = {
    auth: {
      getSession: jest.fn(async (): Promise<unknown> => ({
        data: { session: SESSION },
        error: null,
      })),
      setSession: jest.fn(async () => ({ error: null })),
      verifyOtp: jest.fn(async (): Promise<unknown> => ({ error: null })),
    },
    functions: {
      invoke: jest.fn(async (): Promise<unknown> => ({ data: { ok: true }, error: null })),
    },
    rpc: jest.fn(async (name: string, _args?: unknown): Promise<unknown> => ({
      data: ROWS[name] ?? [],
      error: null,
    })),
  };
  // Solo se simula lo que el servicio usa del cliente.
  return { client, service: new SupabaseAccountService(() => client as unknown as ApiClient) };
}

it('al entrar guarda la sesión que devuelve la función', async () => {
  const { client, service } = setup();
  client.functions.invoke.mockResolvedValue({
    data: { ok: true, session: { accessToken: 'a', refreshToken: 'r' } },
    error: null,
  });
  expect(await service.signIn('ana', 'x')).toEqual({ ok: true, value: null });
  expect(client.auth.setSession).toHaveBeenCalledWith({ access_token: 'a', refresh_token: 'r' });
});

it('pasa tal cual el motivo de la función, y distingue estar sin internet', async () => {
  const { client, service } = setup();
  const paused = { ok: false, problem: 'paused', waitSeconds: 60 };
  client.functions.invoke.mockResolvedValueOnce({ data: paused, error: null });
  expect(await service.signIn('ana', 'x')).toEqual(paused);
  client.functions.invoke.mockResolvedValueOnce({ data: null, error: new FunctionsFetchError({}) });
  expect(await service.signIn('ana', 'x')).toEqual({ ok: false, problem: 'offline' });
});

it('un código equivocado o vencido se dice igual', async () => {
  const { client, service } = setup();
  client.auth.verifyOtp.mockResolvedValue({ error: new AuthApiError('no', 403, 'otp_expired') });
  expect(await service.confirmEmail('ana@x.com', '1')).toEqual({
    ok: false,
    problem: 'invalid-code',
  });
});

it('arma el perfil con los códigos de los instrumentos', async () => {
  const { service } = setup();
  expect(await service.loadProfile()).toEqual({
    ok: true,
    value: {
      userId: 'ana-id',
      email: 'ana@x.com',
      username: 'ana',
      firstName: 'Ana',
      lastName: '',
      instruments: ['Bajo'],
    },
  });
});

it('sin internet la sesión sigue; solo termina si el servidor la rechaza', async () => {
  const { client, service } = setup();
  client.auth.getSession.mockResolvedValueOnce({
    data: { session: null },
    error: new AuthRetryableFetchError('sin red', 0),
  });
  expect(await service.loadProfile()).toMatchObject({ problem: 'offline' });
  client.auth.getSession.mockResolvedValueOnce({ data: { session: null }, error: null });
  expect(await service.loadProfile()).toMatchObject({ problem: 'session-ended' });
});

it('guarda los instrumentos por su Id: primero los nuevos y luego cuáles quedan', async () => {
  const { client, service } = setup();
  await service.saveDetails({ firstName: ' Ana ', lastName: '', instruments: ['Bajo'] });
  expect(client.rpc.mock.calls).toEqual([
    ['SP_TPerfil_ActualizarNombreApellidos', { p_Nombre: 'Ana', p_Apellidos: '' }],
    ['SP_TInstrumento_Obtener'],
    ['SP_TUsuarioInstrumento_Insertar', { p_IdInstrumento: [5] }],
    ['SP_TUsuarioInstrumento_Actualizar', { p_IdInstrumento: [5] }],
  ]);
});
