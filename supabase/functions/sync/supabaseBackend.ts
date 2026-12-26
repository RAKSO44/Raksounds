import { createClient } from 'npm:@supabase/supabase-js@2.121.0';

import type { Backend } from './handler.ts';

const env = (name: string): string => {
  const value = Deno.env.get(name);
  if (value === undefined) throw new Error(`Falta la variable ${name}`);
  return value;
};

/**
 * Sin permisos de administrador: todo se hace con la sesión de quien llama, así
 * que la RLS solo le deja tocar lo suyo.
 */
export function supabaseBackend(request: Request): Backend {
  const authorization = request.headers.get('Authorization') ?? '';
  const client = createClient(
    env('SUPABASE_URL'),
    JSON.parse(env('SUPABASE_PUBLISHABLE_KEYS')).default,
    {
      auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
      db: { schema: 'api' },
      global: { headers: { Authorization: authorization } },
    },
  );
  return {
    async currentUserId() {
      const { data } = await client.auth.getUser(authorization.replace(/^Bearer /, ''));
      return data.user?.id ?? null;
    },
    async rpc(name, args = {}) {
      const { data, error } = await client.rpc(name, args);
      if (error !== null) throw new Error(`${name}: ${error.code} ${error.message}`);
      return data;
    },
  };
}
