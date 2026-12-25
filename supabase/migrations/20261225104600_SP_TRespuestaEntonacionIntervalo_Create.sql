/*
	Objeto: Funciones de progreso."T_RespuestaEntonacionIntervalo"
	Tipo de Cambio: CREATE FUNCTION
	Autor: Oscar Alonso Cruzalegui Castillo
	Fecha: 2026-12-25
	Descripcion: Escritura de T_RespuestaEntonacionIntervalo.

	Rollback:
	DROP FUNCTION api."SP_TRespuestaEntonacionIntervalo_Insertar"(BIGINT[], INTEGER[], INTEGER[]);
*/

-- =============================================
-- Author: Oscar Alonso Cruzalegui Castillo
-- Fecha Creacion: 2026-12-25
-- Descripcion: Registra filas de T_RespuestaEntonacionIntervalo del usuario autenticado, un elemento por fila en cada arreglo. Las ya enviadas se omiten.
-- Parametros entrada: p_IdRespuesta: respuesta que detalla, p_IdIntervalo: intervalo pedido, p_DesviacionCent: desviacion en cents
-- Excepciones: Ninguna
-- Retorna: IdRespuestaEntonacionIntervalo, IdRespuesta
-- Version: 1.0.0
-- Ejemplo Validacion: SELECT * FROM api."SP_TRespuestaEntonacionIntervalo_Insertar"('{}', '{}', '{}');
-- =============================================

CREATE OR REPLACE FUNCTION api."SP_TRespuestaEntonacionIntervalo_Insertar"
(
	"p_IdRespuesta" BIGINT[]
	,"p_IdIntervalo" INTEGER[]
	,"p_DesviacionCent" INTEGER[]
)
RETURNS TABLE
(
	"IdRespuestaEntonacionIntervalo" BIGINT
	,"IdRespuesta" BIGINT
)
LANGUAGE sql
VOLATILE
SECURITY INVOKER
SET search_path = ''
AS $$
	INSERT INTO progreso."T_RespuestaEntonacionIntervalo"
	(
		"IdRespuesta"
		,"IdIntervalo"
		,"DesviacionCent"
	)
	SELECT
		D."IdRespuesta"
		,D."IdIntervalo"
		,D."DesviacionCent"
	FROM
		UNNEST
		(
			"p_IdRespuesta"
			,"p_IdIntervalo"
			,"p_DesviacionCent"
		) AS D
		(
			"IdRespuesta"
			,"IdIntervalo"
			,"DesviacionCent"
		)
	ON CONFLICT ("IdRespuesta") DO NOTHING
	RETURNING
		"Id" AS "IdRespuestaEntonacionIntervalo"
		,"IdRespuesta";
$$;

REVOKE EXECUTE ON FUNCTION api."SP_TRespuestaEntonacionIntervalo_Insertar"(BIGINT[], INTEGER[], INTEGER[]) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION api."SP_TRespuestaEntonacionIntervalo_Insertar"(BIGINT[], INTEGER[], INTEGER[]) TO authenticated;
COMMENT ON FUNCTION api."SP_TRespuestaEntonacionIntervalo_Insertar"(BIGINT[], INTEGER[], INTEGER[]) IS 'Registra filas de T_RespuestaEntonacionIntervalo del usuario autenticado, un elemento por fila en cada arreglo. Las ya enviadas se omiten.';
