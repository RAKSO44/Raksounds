# infrastructure/supabase/

Lo único que habla con Supabase. Las pantallas usan `IAccountService`
(`domain/account`) a través de los hooks de su feature.

- `client.ts` — el cliente, creado al primer uso. La clave es la publicable.
- `SupabaseAccountService.ts` — cuenta y perfil. Lo delicado (registro, entrada,
  recuperación y nombre de usuario) lo hace la Edge Function `supabase/functions/account`.
- `SupabaseProgressSyncService.ts` — sube y baja el progreso (`IProgressSyncService`,
  `domain/sync`) por la Edge Function `supabase/functions/sync`.
- `apiTypes.ts` — **generado**, no se edita:
  `npx supabase gen types typescript --remote --schema api`, y después Prettier.

La sesión no caduca: se renueva sola al usarla. Sin internet sigue guardada y las
operaciones responden `offline`.
