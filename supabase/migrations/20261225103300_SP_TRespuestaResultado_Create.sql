/*
	Objeto: Funciones de catalogo."T_RespuestaResultado"
	Tipo de Cambio: CREATE FUNCTION
	Autor: Oscar Alonso Cruzalegui Castillo
	Fecha: 2026-12-25
	Descripcion: Lectura del catalogo T_RespuestaResultado.

	Rollback:
	DROP FUNCTION api."SP_TRespuestaResultado_Obtener"();
*/

-- =============================================
-- Author: Oscar Alonso Cruzalegui Castillo
-- Fecha Creacion: 2026-12-25
-- Descripcion: Filas vigentes del catalogo T_RespuestaResultado, para convertir codigos en Id.
-- Parametros entrada: Ninguna
-- Excepciones: Ninguna
-- Retorna: IdRespuestaResultado, Codigo, Nombre
-- Version: 1.0.0
-- Ejemplo Validacion: SELECT * FROM api."SP_TRespuestaResultado_Obtener"();
-- =============================================

CREATE OR REPLACE FUNCTION api."SP_TRespuestaResultado_Obtener"
()
RETURNS TABLE
(
	"IdRespuestaResultado" INTEGER
	,"Codigo" VARCHAR
	,"Nombre" VARCHAR
)
LANGUAGE sql
STABLE
SECURITY INVOKER
SET search_path = ''
AS $$
	SELECT
		RR."Id" AS "IdRespuestaResultado"
		,RR."Codigo"
		,RR."Nombre"
	FROM
		catalogo."T_RespuestaResultado" RR
	WHERE
		RR."Estado" = TRUE
	ORDER BY
		RR."Id";
$$;

REVOKE EXECUTE ON FUNCTION api."SP_TRespuestaResultado_Obtener"() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION api."SP_TRespuestaResultado_Obtener"() TO authenticated;
COMMENT ON FUNCTION api."SP_TRespuestaResultado_Obtener"() IS 'Filas vigentes del catalogo T_RespuestaResultado, para convertir codigos en Id.';
