/*
	Objeto: Funciones de usuario."T_PoliticaAceptacion"
	Tipo de Cambio: CREATE FUNCTION
	Autor: Oscar Alonso Cruzalegui Castillo
	Fecha: 2026-12-25
	Descripcion: Registro y lectura de las aceptaciones de la politica.

	Rollback:
	DROP FUNCTION api."SP_TPoliticaAceptacion_Insertar"(UUID, INTEGER);
	DROP FUNCTION api."SP_TPoliticaAceptacion_Obtener"();
*/

-- =============================================
-- Author: Oscar Alonso Cruzalegui Castillo
-- Fecha Creacion: 2026-12-25
-- Descripcion: Registra que una cuenta acepto una version. Solo Edge Function. Si ya la habia aceptado, conserva la primera fecha.
-- Parametros entrada: p_IdUsuarioAuth: usuario que acepta, p_IdPoliticaVersion: version aceptada
-- Excepciones: Ninguna
-- Retorna: IdPoliticaAceptacion
-- Version: 1.0.0
-- Ejemplo Validacion: SELECT * FROM api."SP_TPoliticaAceptacion_Insertar"('00000000-0000-0000-0000-000000000000', 1);
-- =============================================

CREATE OR REPLACE FUNCTION api."SP_TPoliticaAceptacion_Insertar"
(
	"p_IdUsuarioAuth" UUID
	,"p_IdPoliticaVersion" INTEGER
)
RETURNS TABLE
(
	"IdPoliticaAceptacion" INTEGER
)
LANGUAGE sql
VOLATILE
SECURITY INVOKER
SET search_path = ''
AS $$
	INSERT INTO usuario."T_PoliticaAceptacion"
	(
		"IdUsuarioAuth"
		,"IdPoliticaVersion"
		,"Estado"
		,"UsuarioCreacion"
		,"UsuarioModificacion"
		,"FechaCreacion"
		,"FechaModificacion"
	)
	VALUES
	(
		"p_IdUsuarioAuth"
		,"p_IdPoliticaVersion"
		,TRUE
		,"p_IdUsuarioAuth"::TEXT
		,"p_IdUsuarioAuth"::TEXT
		,NOW()
		,NOW()
	)
	ON CONFLICT ("IdUsuarioAuth", "IdPoliticaVersion") DO NOTHING
	RETURNING
		"Id" AS "IdPoliticaAceptacion";
$$;

REVOKE EXECUTE ON FUNCTION api."SP_TPoliticaAceptacion_Insertar"(UUID, INTEGER) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION api."SP_TPoliticaAceptacion_Insertar"(UUID, INTEGER) TO service_role;
COMMENT ON FUNCTION api."SP_TPoliticaAceptacion_Insertar"(UUID, INTEGER) IS 'Registra que una cuenta acepto una version. Solo Edge Function. Si ya la habia aceptado, conserva la primera fecha.';

-- =============================================
-- Author: Oscar Alonso Cruzalegui Castillo
-- Fecha Creacion: 2026-12-25
-- Descripcion: Versiones de la politica aceptadas por el usuario autenticado.
-- Parametros entrada: Ninguna
-- Excepciones: Ninguna
-- Retorna: IdPoliticaAceptacion, IdPoliticaVersion, FechaCreacion
-- Version: 1.0.0
-- Ejemplo Validacion: SELECT * FROM api."SP_TPoliticaAceptacion_Obtener"();
-- =============================================

CREATE OR REPLACE FUNCTION api."SP_TPoliticaAceptacion_Obtener"
()
RETURNS TABLE
(
	"IdPoliticaAceptacion" INTEGER
	,"IdPoliticaVersion" INTEGER
	,"FechaCreacion" TIMESTAMPTZ
)
LANGUAGE sql
STABLE
SECURITY INVOKER
SET search_path = ''
AS $$
	SELECT
		PA."Id" AS "IdPoliticaAceptacion"
		,PA."IdPoliticaVersion"
		,PA."FechaCreacion"
	FROM
		usuario."T_PoliticaAceptacion" PA
	WHERE
		PA."IdUsuarioAuth" = (SELECT auth.uid())
		AND PA."Estado" = TRUE
	ORDER BY
		PA."Id";
$$;

REVOKE EXECUTE ON FUNCTION api."SP_TPoliticaAceptacion_Obtener"() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION api."SP_TPoliticaAceptacion_Obtener"() TO authenticated;
COMMENT ON FUNCTION api."SP_TPoliticaAceptacion_Obtener"() IS 'Versiones de la politica aceptadas por el usuario autenticado.';
