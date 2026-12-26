import { createClient, SupabaseClient } from '@supabase/supabase-js';

import type { Database } from './apiTypes';
import { sessionStorage } from './sessionStorage';

export type ApiClient = SupabaseClient<Database, 'api'>;

/** Públicas por diseño: lo que protege los datos son los permisos y la RLS. */
const URL = 'https://mbjpjijbfbwzxvdlxbke.supabase.co';
const PUBLISHABLE_KEY = 'sb_publishable_U1Y07ZNqzwa7QH-ZfAUHuQ_Gsu9to_g';

let client: ApiClient | null = null;

/**
 * El cliente, creado al usarlo por primera vez: sin cuenta no hace falta, y el
 * export web corre en Node, donde no hay dónde guardar la sesión.
 */
export function apiClient(): ApiClient {
  client ??= createClient<Database, 'api'>(URL, PUBLISHABLE_KEY, {
    db: { schema: 'api' },
    auth: {
      storage: sessionStorage,
      persistSession: true,
      // Se renueva al pedirla (`getSession`): un temporizador no aporta nada aquí.
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });
  return client;
}
