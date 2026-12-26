/*
	Objeto: api, auth.users
	Tipo de Cambio: GRANT
	Autor: Oscar Alonso Cruzalegui Castillo
	Fecha: 2026-12-25
	Descripcion: Permite que las Edge Functions (rol service_role) llamen a las funciones de api y lean tres columnas de auth.users: hacen falta antes de iniciar sesion, cuando aun no hay auth.uid().

	Rollback:
	REVOKE USAGE ON SCHEMA api FROM service_role;
	REVOKE SELECT (id, email, email_confirmed_at) ON auth.users FROM service_role;
*/
GRANT USAGE ON SCHEMA api TO service_role;

GRANT SELECT (id, email, email_confirmed_at) ON auth.users TO service_role;
