/*
	Objeto: Funciones de progreso."T_RespuestaEntonacionAcorde"
	Tipo de Cambio: CREATE FUNCTION
	Autor: Oscar Alonso Cruzalegui Castillo
	Fecha: 2026-12-25
	Descripcion: Escritura de T_RespuestaEntonacionAcorde.

	Rollback:
	DROP FUNCTION api."SP_TRespuestaEntonacionAcorde_Insertar"(BIGINT[], INTEGER[], INTEGER[], INTEGER[], INTEGER[]);
*/

-- =============================================
-- Author: Oscar Alonso Cruzalegui Castillo
-- Fecha Creacion: 2026-12-25
-- Descripcion: Registra filas de T_RespuestaEntonacionAcorde del usuario autenticado, un elemento por fila en cada arreglo. Las ya enviadas se omiten.
-- Parametros entrada: p_IdRespuesta: respuesta que detalla, p_IdAcordeTipo: lo que sonaba, p_IdAcordeFuncion: papel de la nota pedida, p_Inversion: inversion del acorde, p_DesviacionCent: desviacion en cents
-- Excepciones: Ninguna
-- Retorna: IdRespuestaEntonacionAcorde, IdRespuesta
-- Version: 1.0.0
-- Ejemplo Validacion: SELECT * FROM api."SP_TRespuestaEntonacionAcorde_Insertar"('{}', '{}', '{}', '{}', '{}');
-- =============================================

CREATE OR REPLACE FUNCTION api."SP_TRespuestaEntonacionAcorde_Insertar"
(
	"p_IdRespuesta" BIGINT[]
	,"p_IdAcordeTipo" INTEGER[]
	,"p_IdAcordeFuncion" INTEGER[]
	,"p_Inversion" INTEGER[]
	,"p_DesviacionCent" INTEGER[]
)
RETURNS TABLE
(
	"IdRespuestaEntonacionAcorde" BIGINT
	,"IdRespuesta" BIGINT
)
LANGUAGE sql
VOLATILE
SECURITY INVOKER
SET search_path = ''
AS $$
	INSERT INTO progreso."T_RespuestaEntonacionAcorde"
	(
		"IdRespuesta"
		,"IdAcordeTipo"
		,"IdAcordeFuncion"
		,"Inversion"
		,"DesviacionCent"
	)
	SELECT
		D."IdRespuesta"
		,D."IdAcordeTipo"
		,D."IdAcordeFuncion"
		,D."Inversion"
		,D."DesviacionCent"
	FROM
		UNNEST
		(
			"p_IdRespuesta"
			,"p_IdAcordeTipo"
			,"p_IdAcordeFuncion"
			,"p_Inversion"
			,"p_DesviacionCent"
		) AS D
		(
			"IdRespuesta"
			,"IdAcordeTipo"
			,"IdAcordeFuncion"
			,"Inversion"
			,"DesviacionCent"
		)
	ON CONFLICT ("IdRespuesta") DO NOTHING
	RETURNING
		"Id" AS "IdRespuestaEntonacionAcorde"
		,"IdRespuesta";
$$;

REVOKE EXECUTE ON FUNCTION api."SP_TRespuestaEntonacionAcorde_Insertar"(BIGINT[], INTEGER[], INTEGER[], INTEGER[], INTEGER[]) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION api."SP_TRespuestaEntonacionAcorde_Insertar"(BIGINT[], INTEGER[], INTEGER[], INTEGER[], INTEGER[]) TO authenticated;
COMMENT ON FUNCTION api."SP_TRespuestaEntonacionAcorde_Insertar"(BIGINT[], INTEGER[], INTEGER[], INTEGER[], INTEGER[]) IS 'Registra filas de T_RespuestaEntonacionAcorde del usuario autenticado, un elemento por fila en cada arreglo. Las ya enviadas se omiten.';
