import { createClient } from 'npm:@supabase/supabase-js@2.121.0';

import type { AuthUser, Backend } from './handler.ts';

const env = (name: string): string => {
  const value = Deno.env.get(name);
  if (value === undefined) throw new Error(`Falta la variable ${name}`);
  return value;
};
const defaultKey = (name: string): string => JSON.parse(env(name)).default;

// Sin sesión compartida: el mismo proceso atiende a personas distintas.
const options = {
  auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  db: { schema: 'api' },
};
/** Con permisos de administrador: solo existe aquí, nunca en la app. */
const admin = createClient(env('SUPABASE_URL'), defaultKey('SUPABASE_SECRET_KEYS'), options);
/** Uno nuevo por operación: `signIn` y `verifyOtp` dejan la sesión puesta en el cliente. */
const visitor = () =>
  createClient(env('SUPABASE_URL'), defaultKey('SUPABASE_PUBLISHABLE_KEYS'), options);

const UNIQUE_VIOLATION = '23505';

async function rows(name: string, args: Record<string, unknown> = {}) {
  const { data, error } = await admin.rpc(name, args);
  if (error !== null) throw error;
  return data;
}

async function userById(id: string): Promise<AuthUser | null> {
  const { data, error } = await admin.auth.admin.getUserById(id);
  if (error !== null) throw error;
  return { id, email: data.user.email ?? '', confirmed: data.user.email_confirmed_at != null };
}

const now = () => new Date().toISOString();

export function supabaseBackend(request: Request): Backend {
  return {
    async findByEmail(email) {
      const [user] = await rows('SP_UsuarioAuth_ObtenerPorCorreo', { p_Correo: email });
      return user === undefined
        ? null
        : { id: user.IdUsuarioAuth, email, confirmed: user.EsConfirmado };
    },

    async findByUsername(username) {
      const [profile] = await rows('SP_TPerfil_ObtenerPorNombreUsuario', {
        p_NombreUsuario: username,
      });
      return profile === undefined ? null : userById(profile.IdUsuarioAuth);
    },

    async currentUserId() {
      const token = request.headers.get('Authorization')?.replace(/^Bearer /, '') ?? '';
      const { data } = await admin.auth.getUser(token);
      return data.user?.id ?? null;
    },

    async signUp(email, password) {
      const { data, error } = await visitor().auth.signUp({ email, password });
      if (error !== null) {
        console.error('signUp', error.code, error.message);
        if (error.code === 'over_email_send_rate_limit') return 'too-many-emails';
        return /sending/i.test(error.message) ? 'email-not-sent' : 'service';
      }
      // Con un correo ya confirmado, Supabase responde con un usuario inventado.
      if (data.user === null || data.user.identities?.length === 0) return 'email-taken';
      return { userId: data.user.id };
    },

    async deleteUser(userId) {
      const { error } = await admin.auth.admin.deleteUser(userId);
      if (error !== null) throw error;
    },

    async createAccountRows(userId, username) {
      const { error } = await admin.rpc('SP_TPerfil_Insertar', {
        p_IdUsuarioAuth: userId,
        p_NombreUsuario: username,
        p_Nombre: '',
        p_Apellidos: '',
      });
      if (error?.code === UNIQUE_VIOLATION) return 'username-taken';
      if (error !== null) throw error;
      await rows('SP_TAccesoIntento_Insertar', {
        p_IdUsuarioAuth: userId,
        p_TotalFallo: 0,
        p_FechaFinPausa: now(),
      });
      const versions = await rows('SP_TPoliticaVersion_Obtener');
      await rows('SP_TPoliticaAceptacion_Insertar', {
        p_IdUsuarioAuth: userId,
        p_IdPoliticaVersion: versions[versions.length - 1].IdPoliticaVersion,
      });
      return 'done';
    },

    async signIn(email, password) {
      const { data, error } = await visitor().auth.signInWithPassword({ email, password });
      if (error?.code === 'invalid_credentials') return 'bad-credentials';
      if (error?.code === 'email_not_confirmed') return 'unconfirmed';
      if (error !== null) throw error;
      return {
        accessToken: data.session.access_token,
        refreshToken: data.session.refresh_token,
      };
    },

    async attempts(userId) {
      const [row] = await rows('SP_TAccesoIntento_ObtenerPorIdUsuarioAuth', {
        p_IdUsuarioAuth: userId,
      });
      return { failures: row.TotalFallo, pausedUntilMs: Date.parse(row.FechaFinPausa) };
    },

    async addFailure(userId) {
      const [row] = await rows('SP_TAccesoIntento_ActualizarIncremento', {
        p_IdUsuarioAuth: userId,
      });
      return row.TotalFallo;
    },

    async pauseUntil(userId, untilMs) {
      await rows('SP_TAccesoIntento_ActualizarFechaFinPausa', {
        p_IdUsuarioAuth: userId,
        p_FechaFinPausa: new Date(untilMs).toISOString(),
      });
    },

    async clearAttempts(userId) {
      await rows('SP_TAccesoIntento_ActualizarReinicio', {
        p_IdUsuarioAuth: userId,
        p_TotalFallo: 0,
        p_FechaFinPausa: now(),
      });
    },

    async resetPassword(email, code, password) {
      const client = visitor();
      const { data, error } = await client.auth.verifyOtp({ email, token: code, type: 'recovery' });
      if (error?.code === 'otp_expired' || error?.code === 'validation_failed') {
        return 'invalid-code';
      }
      if (error !== null) throw error;
      const userId = data.user?.id;
      if (userId === undefined) return 'invalid-code';
      const changed = await client.auth.updateUser({ password });
      // Repetir la contraseña actual está permitido: ya es la que se quería.
      if (changed.error !== null && changed.error.code !== 'same_password') throw changed.error;
      // La sesión del código era solo para esto: se entra con la contraseña.
      await client.auth.signOut({ scope: 'local' });
      return { userId };
    },

    async renameUser(userId, username) {
      const { error } = await admin.rpc('SP_TPerfil_ActualizarNombreUsuario', {
        p_IdUsuarioAuth: userId,
        p_NombreUsuario: username,
      });
      if (error?.code === UNIQUE_VIOLATION) return 'username-taken';
      if (error !== null) throw error;
      return 'done';
    },
  };
}
