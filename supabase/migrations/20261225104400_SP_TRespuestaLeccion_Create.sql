/*
	Objeto: Funciones de progreso."T_RespuestaLeccion"
	Tipo de Cambio: CREATE FUNCTION
	Autor: Oscar Alonso Cruzalegui Castillo
	Fecha: 2026-12-25
	Descripcion: Escritura de T_RespuestaLeccion.

	Rollback:
	DROP FUNCTION api."SP_TRespuestaLeccion_Insertar"(BIGINT[], TEXT[], TEXT[]);
*/

-- =============================================
-- Author: Oscar Alonso Cruzalegui Castillo
-- Fecha Creacion: 2026-12-25
-- Descripcion: Registra filas de T_RespuestaLeccion del usuario autenticado, un elemento por fila en cada arreglo. Las ya enviadas se omiten.
-- Parametros entrada: p_IdRespuesta: respuesta que detalla, p_RespuestaEsperada: respuesta correcta, p_RespuestaDada: lo respondido
-- Excepciones: Ninguna
-- Retorna: IdRespuestaLeccion, IdRespuesta
-- Version: 1.0.0
-- Ejemplo Validacion: SELECT * FROM api."SP_TRespuestaLeccion_Insertar"('{}', '{}', '{}');
-- =============================================

CREATE OR REPLACE FUNCTION api."SP_TRespuestaLeccion_Insertar"
(
	"p_IdRespuesta" BIGINT[]
	,"p_RespuestaEsperada" TEXT[]
	,"p_RespuestaDada" TEXT[]
)
RETURNS TABLE
(
	"IdRespuestaLeccion" BIGINT
	,"IdRespuesta" BIGINT
)
LANGUAGE sql
VOLATILE
SECURITY INVOKER
SET search_path = ''
AS $$
	INSERT INTO progreso."T_RespuestaLeccion"
	(
		"IdRespuesta"
		,"RespuestaEsperada"
		,"RespuestaDada"
	)
	SELECT
		D."IdRespuesta"
		,D."RespuestaEsperada"
		,D."RespuestaDada"
	FROM
		UNNEST
		(
			"p_IdRespuesta"
			,"p_RespuestaEsperada"
			,"p_RespuestaDada"
		) AS D
		(
			"IdRespuesta"
			,"RespuestaEsperada"
			,"RespuestaDada"
		)
	ON CONFLICT ("IdRespuesta") DO NOTHING
	RETURNING
		"Id" AS "IdRespuestaLeccion"
		,"IdRespuesta";
$$;

REVOKE EXECUTE ON FUNCTION api."SP_TRespuestaLeccion_Insertar"(BIGINT[], TEXT[], TEXT[]) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION api."SP_TRespuestaLeccion_Insertar"(BIGINT[], TEXT[], TEXT[]) TO authenticated;
COMMENT ON FUNCTION api."SP_TRespuestaLeccion_Insertar"(BIGINT[], TEXT[], TEXT[]) IS 'Registra filas de T_RespuestaLeccion del usuario autenticado, un elemento por fila en cada arreglo. Las ya enviadas se omiten.';
