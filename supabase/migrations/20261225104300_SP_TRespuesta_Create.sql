/*
	Objeto: Funciones de progreso."T_Respuesta"
	Tipo de Cambio: CREATE FUNCTION
	Autor: Oscar Alonso Cruzalegui Castillo
	Fecha: 2026-12-25
	Descripcion: Escritura y lectura de respuestas.

	Rollback:
	DROP FUNCTION api."SP_TRespuesta_Insertar"(BIGINT[], INTEGER[], INTEGER[], INTEGER[], INTEGER[], INTEGER[], INTEGER[]);
	DROP FUNCTION api."SP_RespuestaObtenerPorIdActividadRealizada"(BIGINT[]);
*/

-- =============================================
-- Author: Oscar Alonso Cruzalegui Castillo
-- Fecha Creacion: 2026-12-25
-- Descripcion: Registra filas de T_Respuesta del usuario autenticado, un elemento por fila en cada arreglo. Las ya enviadas se omiten.
-- Parametros entrada: p_IdActividadRealizada: actividad, p_IdEjercicioTipo: que se pedia, p_Posicion: lugar en la tanda, p_NumeroIntento: 1 la primera respuesta, p_IdRespuestaResultado: como se califico, p_DuracionMs: tiempo en responder en ms, p_TotalRepeticion: sonidos vueltos a escuchar
-- Excepciones: Ninguna
-- Retorna: IdRespuesta, IdActividadRealizada, Posicion, NumeroIntento
-- Version: 1.0.0
-- Ejemplo Validacion: SELECT * FROM api."SP_TRespuesta_Insertar"('{}', '{}', '{}', '{}', '{}', '{}', '{}');
-- =============================================

CREATE OR REPLACE FUNCTION api."SP_TRespuesta_Insertar"
(
	"p_IdActividadRealizada" BIGINT[]
	,"p_IdEjercicioTipo" INTEGER[]
	,"p_Posicion" INTEGER[]
	,"p_NumeroIntento" INTEGER[]
	,"p_IdRespuestaResultado" INTEGER[]
	,"p_DuracionMs" INTEGER[]
	,"p_TotalRepeticion" INTEGER[]
)
RETURNS TABLE
(
	"IdRespuesta" BIGINT
	,"IdActividadRealizada" BIGINT
	,"Posicion" INTEGER
	,"NumeroIntento" INTEGER
)
LANGUAGE sql
VOLATILE
SECURITY INVOKER
SET search_path = ''
AS $$
	INSERT INTO progreso."T_Respuesta"
	(
		"IdActividadRealizada"
		,"IdEjercicioTipo"
		,"Posicion"
		,"NumeroIntento"
		,"IdRespuestaResultado"
		,"DuracionMs"
		,"TotalRepeticion"
	)
	SELECT
		D."IdActividadRealizada"
		,D."IdEjercicioTipo"
		,D."Posicion"
		,D."NumeroIntento"
		,D."IdRespuestaResultado"
		,D."DuracionMs"
		,D."TotalRepeticion"
	FROM
		UNNEST
		(
			"p_IdActividadRealizada"
			,"p_IdEjercicioTipo"
			,"p_Posicion"
			,"p_NumeroIntento"
			,"p_IdRespuestaResultado"
			,"p_DuracionMs"
			,"p_TotalRepeticion"
		) AS D
		(
			"IdActividadRealizada"
			,"IdEjercicioTipo"
			,"Posicion"
			,"NumeroIntento"
			,"IdRespuestaResultado"
			,"DuracionMs"
			,"TotalRepeticion"
		)
	ON CONFLICT ("IdActividadRealizada", "Posicion", "NumeroIntento") DO NOTHING
	RETURNING
		"Id" AS "IdRespuesta"
		,"IdActividadRealizada"
		,"Posicion"
		,"NumeroIntento";
$$;

REVOKE EXECUTE ON FUNCTION api."SP_TRespuesta_Insertar"(BIGINT[], INTEGER[], INTEGER[], INTEGER[], INTEGER[], INTEGER[], INTEGER[]) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION api."SP_TRespuesta_Insertar"(BIGINT[], INTEGER[], INTEGER[], INTEGER[], INTEGER[], INTEGER[], INTEGER[]) TO authenticated;
COMMENT ON FUNCTION api."SP_TRespuesta_Insertar"(BIGINT[], INTEGER[], INTEGER[], INTEGER[], INTEGER[], INTEGER[], INTEGER[]) IS 'Registra filas de T_Respuesta del usuario autenticado, un elemento por fila en cada arreglo. Las ya enviadas se omiten.';

-- =============================================
-- Author: Oscar Alonso Cruzalegui Castillo
-- Fecha Creacion: 2026-12-25
-- Descripcion: Respuestas de unas actividades del usuario autenticado.
-- Parametros entrada: p_IdActividadRealizada: actividades a consultar
-- Excepciones: Ninguna
-- Retorna: IdRespuesta, IdActividadRealizada, IdEjercicioTipo, Posicion, NumeroIntento, IdRespuestaResultado, DuracionMs, TotalRepeticion
-- Version: 1.0.0
-- Ejemplo Validacion: SELECT * FROM api."SP_RespuestaObtenerPorIdActividadRealizada"('{}');
-- =============================================

CREATE OR REPLACE FUNCTION api."SP_RespuestaObtenerPorIdActividadRealizada"
(
	"p_IdActividadRealizada" BIGINT[]
)
RETURNS TABLE
(
	"IdRespuesta" BIGINT
	,"IdActividadRealizada" BIGINT
	,"IdEjercicioTipo" INTEGER
	,"Posicion" INTEGER
	,"NumeroIntento" INTEGER
	,"IdRespuestaResultado" INTEGER
	,"DuracionMs" INTEGER
	,"TotalRepeticion" INTEGER
)
LANGUAGE sql
STABLE
SECURITY INVOKER
SET search_path = ''
AS $$
	SELECT
		R."Id" AS "IdRespuesta"
		,R."IdActividadRealizada"
		,R."IdEjercicioTipo"
		,R."Posicion"
		,R."NumeroIntento"
		,R."IdRespuestaResultado"
		,R."DuracionMs"
		,R."TotalRepeticion"
	FROM
		progreso."T_Respuesta" R
	INNER JOIN progreso."T_ActividadRealizada" AR ON AR."Id" = R."IdActividadRealizada"
	WHERE
		AR."IdUsuarioAuth" = (SELECT auth.uid())
		AND R."IdActividadRealizada" = ANY("p_IdActividadRealizada")
		AND AR."Estado" = TRUE
	ORDER BY
		R."Id";
$$;

REVOKE EXECUTE ON FUNCTION api."SP_RespuestaObtenerPorIdActividadRealizada"(BIGINT[]) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION api."SP_RespuestaObtenerPorIdActividadRealizada"(BIGINT[]) TO authenticated;
COMMENT ON FUNCTION api."SP_RespuestaObtenerPorIdActividadRealizada"(BIGINT[]) IS 'Respuestas de unas actividades del usuario autenticado.';
