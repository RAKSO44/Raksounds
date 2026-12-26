/*
	Objeto: Funciones de usuario."T_PoliticaVersion"
	Tipo de Cambio: CREATE FUNCTION
	Autor: Oscar Alonso Cruzalegui Castillo
	Fecha: 2026-12-25
	Descripcion: Lectura de las versiones de la politica.

	Rollback:
	DROP FUNCTION api."SP_TPoliticaVersion_Obtener"();
*/

-- =============================================
-- Author: Oscar Alonso Cruzalegui Castillo
-- Fecha Creacion: 2026-12-25
-- Descripcion: Versiones de la politica de privacidad. La vigente es la ultima fila.
-- Parametros entrada: Ninguna
-- Excepciones: Ninguna
-- Retorna: IdPoliticaVersion, Version, Enlace
-- Version: 1.0.0
-- Ejemplo Validacion: SELECT * FROM api."SP_TPoliticaVersion_Obtener"();
-- =============================================

CREATE OR REPLACE FUNCTION api."SP_TPoliticaVersion_Obtener"
()
RETURNS TABLE
(
	"IdPoliticaVersion" INTEGER
	,"Version" VARCHAR
	,"Enlace" VARCHAR
)
LANGUAGE sql
STABLE
SECURITY INVOKER
SET search_path = ''
AS $$
	SELECT
		PV."Id" AS "IdPoliticaVersion"
		,PV."Version"
		,PV."Enlace"
	FROM
		usuario."T_PoliticaVersion" PV
	WHERE
		PV."Estado" = TRUE
	ORDER BY
		PV."Id";
$$;

REVOKE EXECUTE ON FUNCTION api."SP_TPoliticaVersion_Obtener"() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION api."SP_TPoliticaVersion_Obtener"() TO authenticated, service_role;
COMMENT ON FUNCTION api."SP_TPoliticaVersion_Obtener"() IS 'Versiones de la politica de privacidad. La vigente es la ultima fila.';
