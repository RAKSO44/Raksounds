/*
	Objeto: Funciones de progreso."T_RespuestaIntervalo"
	Tipo de Cambio: CREATE FUNCTION
	Autor: Oscar Alonso Cruzalegui Castillo
	Fecha: 2026-12-25
	Descripcion: Escritura de T_RespuestaIntervalo.

	Rollback:
	DROP FUNCTION api."SP_TRespuestaIntervalo_Insertar"(BIGINT[], INTEGER[], INTEGER[]);
*/

-- =============================================
-- Author: Oscar Alonso Cruzalegui Castillo
-- Fecha Creacion: 2026-12-25
-- Descripcion: Registra filas de T_RespuestaIntervalo del usuario autenticado, un elemento por fila en cada arreglo. Las ya enviadas se omiten.
-- Parametros entrada: p_IdRespuesta: respuesta que detalla, p_IdIntervalo_Correcto: intervalo correcto, p_IdIntervalo_Elegido: intervalo elegido
-- Excepciones: Ninguna
-- Retorna: IdRespuestaIntervalo, IdRespuesta
-- Version: 1.0.0
-- Ejemplo Validacion: SELECT * FROM api."SP_TRespuestaIntervalo_Insertar"('{}', '{}', '{}');
-- =============================================

CREATE OR REPLACE FUNCTION api."SP_TRespuestaIntervalo_Insertar"
(
	"p_IdRespuesta" BIGINT[]
	,"p_IdIntervalo_Correcto" INTEGER[]
	,"p_IdIntervalo_Elegido" INTEGER[]
)
RETURNS TABLE
(
	"IdRespuestaIntervalo" BIGINT
	,"IdRespuesta" BIGINT
)
LANGUAGE sql
VOLATILE
SECURITY INVOKER
SET search_path = ''
AS $$
	INSERT INTO progreso."T_RespuestaIntervalo"
	(
		"IdRespuesta"
		,"IdIntervalo_Correcto"
		,"IdIntervalo_Elegido"
	)
	SELECT
		D."IdRespuesta"
		,D."IdIntervalo_Correcto"
		,D."IdIntervalo_Elegido"
	FROM
		UNNEST
		(
			"p_IdRespuesta"
			,"p_IdIntervalo_Correcto"
			,"p_IdIntervalo_Elegido"
		) AS D
		(
			"IdRespuesta"
			,"IdIntervalo_Correcto"
			,"IdIntervalo_Elegido"
		)
	ON CONFLICT ("IdRespuesta") DO NOTHING
	RETURNING
		"Id" AS "IdRespuestaIntervalo"
		,"IdRespuesta";
$$;

REVOKE EXECUTE ON FUNCTION api."SP_TRespuestaIntervalo_Insertar"(BIGINT[], INTEGER[], INTEGER[]) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION api."SP_TRespuestaIntervalo_Insertar"(BIGINT[], INTEGER[], INTEGER[]) TO authenticated;
COMMENT ON FUNCTION api."SP_TRespuestaIntervalo_Insertar"(BIGINT[], INTEGER[], INTEGER[]) IS 'Registra filas de T_RespuestaIntervalo del usuario autenticado, un elemento por fila en cada arreglo. Las ya enviadas se omiten.';
