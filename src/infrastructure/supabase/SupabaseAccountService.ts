import {
  AuthError,
  FunctionsFetchError,
  isAuthRetryableFetchError,
  PostgrestError,
  Session,
} from '@supabase/supabase-js';

import {
  AccountProblem,
  AccountResult,
  IAccountService,
  InstrumentCode,
  isInstrumentCode,
  normalizeIdentifier,
  Profile,
  ProfileDetails,
  Registration,
} from '@/domain/account';

import type { ApiClient } from './client';

/** Lo que responde la Edge Function `account` (`supabase/functions/account/handler.ts`). */
type Reply =
  | { ok: true; session?: { accessToken: string; refreshToken: string } }
  | { ok: false; problem: AccountProblem; waitSeconds?: number; email?: string };

const DONE = { ok: true, value: null } as const;
const fail = (problem: AccountProblem) => ({ ok: false, problem }) as const;

function authProblem(error: AuthError): AccountProblem {
  if (isAuthRetryableFetchError(error)) return 'offline';
  switch (error.code) {
    case 'otp_expired':
      return 'invalid-code';
    case 'over_email_send_rate_limit':
      return 'too-many-emails';
    default:
      return /sending/i.test(error.message) ? 'email-not-sent' : 'service';
  }
}

/** Sin conexión, la petición ni sale: PostgREST lo devuelve sin código de error. */
const dataProblem = (error: PostgrestError): AccountProblem =>
  error.code === '' ? 'offline' : 'service';

export class SupabaseAccountService implements IAccountService {
  constructor(private readonly client: () => ApiClient) {}

  register(registration: Registration): Promise<AccountResult> {
    return this.call({ action: 'register', ...registration });
  }

  async confirmEmail(email: string, code: string): Promise<AccountResult> {
    const { error } = await this.client().auth.verifyOtp({
      email: normalizeIdentifier(email),
      token: code.trim(),
      type: 'email',
    });
    return error === null ? DONE : fail(authProblem(error));
  }

  async resendCode(email: string): Promise<AccountResult> {
    const { error } = await this.client().auth.resend({
      type: 'signup',
      email: normalizeIdentifier(email),
    });
    return error === null ? DONE : fail(authProblem(error));
  }

  signIn(identifier: string, password: string): Promise<AccountResult> {
    return this.call({ action: 'sign-in', identifier, password });
  }

  async sendRecoveryCode(email: string): Promise<AccountResult> {
    const { error } = await this.client().auth.resetPasswordForEmail(normalizeIdentifier(email));
    return error === null ? DONE : fail(authProblem(error));
  }

  resetPassword(email: string, code: string, password: string): Promise<AccountResult> {
    return this.call({ action: 'reset-password', email, code, password });
  }

  async loadProfile(): Promise<AccountResult<Profile>> {
    const session = await this.session();
    if (!session.ok) return session;
    const api = this.client();
    const [profile, selected, catalog] = await Promise.all([
      api.rpc('SP_TPerfil_Obtener'),
      api.rpc('SP_TUsuarioInstrumento_Obtener'),
      api.rpc('SP_TInstrumento_Obtener'),
    ]);
    const error = profile.error ?? selected.error ?? catalog.error;
    if (error !== null) return fail(dataProblem(error));
    const row = profile.data?.[0];
    if (row === undefined) return fail('service');

    const { id, email } = session.value.user;
    const ids = new Set(selected.data?.map((item) => item.IdInstrumento));
    const instruments = (catalog.data ?? [])
      .filter((item) => ids.has(item.IdInstrumento))
      .map((item) => item.Codigo)
      .filter(isInstrumentCode);
    return {
      ok: true,
      value: {
        userId: id,
        email: email ?? '',
        username: row.NombreUsuario,
        firstName: row.Nombre,
        lastName: row.Apellidos,
        instruments,
      },
    };
  }

  async changeUsername(username: string): Promise<AccountResult> {
    const session = await this.session();
    return session.ok ? this.call({ action: 'change-username', username }) : session;
  }

  async saveDetails({ firstName, lastName, instruments }: ProfileDetails): Promise<AccountResult> {
    const session = await this.session();
    if (!session.ok) return session;
    const api = this.client();
    const names = await api.rpc('SP_TPerfil_ActualizarNombreApellidos', {
      p_Nombre: firstName.trim(),
      p_Apellidos: lastName.trim(),
    });
    if (names.error !== null) return fail(dataProblem(names.error));

    const ids = await this.instrumentIds(instruments);
    if (!ids.ok) return ids;
    // Primero los nuevos y después cuáles quedan: si se corta a mitad, repetirlo
    // con la misma lista lo deja bien.
    const added = await api.rpc('SP_TUsuarioInstrumento_Insertar', { p_IdInstrumento: ids.value });
    if (added.error !== null) return fail(dataProblem(added.error));
    const kept = await api.rpc('SP_TUsuarioInstrumento_Actualizar', { p_IdInstrumento: ids.value });
    return kept.error === null ? DONE : fail(dataProblem(kept.error));
  }

  async signOut(): Promise<void> {
    await this.client().auth.signOut({ scope: 'local' });
  }

  private async instrumentIds(codes: readonly InstrumentCode[]): Promise<AccountResult<number[]>> {
    const { data, error } = await this.client().rpc('SP_TInstrumento_Obtener');
    if (error !== null) return fail(dataProblem(error));
    const wanted: readonly string[] = codes;
    const ids = data.filter((item) => wanted.includes(item.Codigo));
    return { ok: true, value: ids.map((item) => item.IdInstrumento) };
  }

  /** La sesión vigente. Sin internet no se pierde: solo no se puede renovar todavía. */
  private async session(): Promise<AccountResult<Session>> {
    const { data, error } = await this.client().auth.getSession();
    if (data.session !== null) return { ok: true, value: data.session };
    return fail(error !== null && isAuthRetryableFetchError(error) ? 'offline' : 'session-ended');
  }

  private async call(body: Record<string, unknown>): Promise<AccountResult> {
    const { data, error } = await this.client().functions.invoke<Reply>('account', { body });
    if (error instanceof FunctionsFetchError) return fail('offline');
    if (error !== null || data === null) return fail('service');
    if (!data.ok) return data;
    if (data.session === undefined) return DONE;
    const signedIn = await this.client().auth.setSession({
      access_token: data.session.accessToken,
      refresh_token: data.session.refreshToken,
    });
    return signedIn.error === null ? DONE : fail(authProblem(signedIn.error));
  }
}
