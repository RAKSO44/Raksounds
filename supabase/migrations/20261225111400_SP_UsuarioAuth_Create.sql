/*
	Objeto: Funciones de auth.users
	Tipo de Cambio: CREATE FUNCTION
	Autor: Oscar Alonso Cruzalegui Castillo
	Fecha: 2026-12-25
	Descripcion: Lectura minima de las cuentas de Supabase Auth. Solo Edge Function.

	Rollback:
	DROP FUNCTION api."SP_UsuarioAuth_ObtenerPorCorreo"(VARCHAR);
*/

-- =============================================
-- Author: Oscar Alonso Cruzalegui Castillo
-- Fecha Creacion: 2026-12-25
-- Descripcion: Cuenta a la que pertenece un correo y si ya lo confirmo. Solo Edge Function: la app nunca recibe este dato.
-- Parametros entrada: p_Correo: correo en minusculas
-- Excepciones: Ninguna
-- Retorna: IdUsuarioAuth, EsConfirmado
-- Version: 1.0.0
-- Ejemplo Validacion: SELECT * FROM api."SP_UsuarioAuth_ObtenerPorCorreo"('persona@ejemplo.com');
-- =============================================

CREATE OR REPLACE FUNCTION api."SP_UsuarioAuth_ObtenerPorCorreo"
(
	"p_Correo" VARCHAR
)
RETURNS TABLE
(
	"IdUsuarioAuth" UUID
	,"EsConfirmado" BOOLEAN
)
LANGUAGE sql
STABLE
SECURITY INVOKER
SET search_path = ''
AS $$
	SELECT
		U.id AS "IdUsuarioAuth"
		,U.email_confirmed_at IS NOT NULL AS "EsConfirmado"
	FROM
		auth.users U
	WHERE
		U.email = "p_Correo"
	ORDER BY
		U.id;
$$;

REVOKE EXECUTE ON FUNCTION api."SP_UsuarioAuth_ObtenerPorCorreo"(VARCHAR) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION api."SP_UsuarioAuth_ObtenerPorCorreo"(VARCHAR) TO service_role;
COMMENT ON FUNCTION api."SP_UsuarioAuth_ObtenerPorCorreo"(VARCHAR) IS 'Cuenta a la que pertenece un correo y si ya lo confirmo. Solo Edge Function: la app nunca recibe este dato.';
