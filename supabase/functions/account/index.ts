import { handleAccount } from './handler.ts';
import { supabaseBackend } from './supabaseBackend.ts';

/**
 * CORS abierto: la función no usa cookies, así que otra web no gana nada llamándola
 * desde el navegador de alguien que no pudiera hacer ya por su cuenta.
 */
const HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers':
    'authorization, x-client-info, apikey, content-type, x-supabase-api-version',
  'Content-Type': 'application/json',
};

Deno.serve(async (request: Request) => {
  if (request.method === 'OPTIONS') return new Response('ok', { headers: HEADERS });
  const reply = (body: unknown) => new Response(JSON.stringify(body), { headers: HEADERS });
  try {
    const body = await request.json().catch(() => null);
    return reply(await handleAccount(body ?? {}, supabaseBackend(request), Date.now()));
  } catch (error) {
    // Solo el error: nunca el cuerpo, que lleva la contraseña.
    console.error('account', error);
    return reply({ ok: false, problem: 'service' });
  }
});
