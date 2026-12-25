/*
	Objeto: Funciones de progreso."T_ActividadRealizada"
	Tipo de Cambio: CREATE FUNCTION
	Autor: Oscar Alonso Cruzalegui Castillo
	Fecha: 2026-12-25
	Descripcion: Escritura y lectura de actividades realizadas.

	Rollback:
	DROP FUNCTION api."SP_TActividadRealizada_Insertar"(UUID[], BIGINT[], INTEGER[], INTEGER[], BOOLEAN[], INTEGER[], BIGINT[], INTEGER[], TIMESTAMPTZ[], TIMESTAMPTZ[]);
	DROP FUNCTION api."SP_TActividadRealizada_ObtenerPorIdentificadorLocal"(UUID[]);
	DROP FUNCTION api."SP_TActividadRealizada_ObtenerPaginado"(INTEGER, INTEGER);
*/

-- =============================================
-- Author: Oscar Alonso Cruzalegui Castillo
-- Fecha Creacion: 2026-12-25
-- Descripcion: Registra filas de T_ActividadRealizada del usuario autenticado, un elemento por fila en cada arreglo. Las ya enviadas se omiten.
-- Parametros entrada: p_IdentificadorLocal: uUID creado en el dispositivo sin internet, p_IdSesion: sesion de uso, p_IdActividad: que se hizo, p_IdActividadEstado: terminada o abandonada, p_EsReintento: es Repasar fallos, p_TotalEjercicio: ejercicios de la tanda, p_Semilla: numero del que salieron los ejercicios, p_DuracionMs: tiempo activo en ms, p_FechaInicio: inicio, p_FechaFin: final
-- Excepciones: Ninguna
-- Retorna: IdActividadRealizada, IdentificadorLocal
-- Version: 1.0.0
-- Ejemplo Validacion: SELECT * FROM api."SP_TActividadRealizada_Insertar"('{}', '{}', '{}', '{}', '{}', '{}', '{}', '{}', '{}', '{}');
-- =============================================

CREATE OR REPLACE FUNCTION api."SP_TActividadRealizada_Insertar"
(
	"p_IdentificadorLocal" UUID[]
	,"p_IdSesion" BIGINT[]
	,"p_IdActividad" INTEGER[]
	,"p_IdActividadEstado" INTEGER[]
	,"p_EsReintento" BOOLEAN[]
	,"p_TotalEjercicio" INTEGER[]
	,"p_Semilla" BIGINT[]
	,"p_DuracionMs" INTEGER[]
	,"p_FechaInicio" TIMESTAMPTZ[]
	,"p_FechaFin" TIMESTAMPTZ[]
)
RETURNS TABLE
(
	"IdActividadRealizada" BIGINT
	,"IdentificadorLocal" UUID
)
LANGUAGE sql
VOLATILE
SECURITY INVOKER
SET search_path = ''
AS $$
	INSERT INTO progreso."T_ActividadRealizada"
	(
		"IdUsuarioAuth"
		,"IdentificadorLocal"
		,"IdSesion"
		,"IdActividad"
		,"IdActividadEstado"
		,"EsReintento"
		,"TotalEjercicio"
		,"Semilla"
		,"DuracionMs"
		,"FechaInicio"
		,"FechaFin"
		,"Estado"
		,"UsuarioCreacion"
		,"UsuarioModificacion"
		,"FechaCreacion"
		,"FechaModificacion"
	)
	SELECT
		(SELECT auth.uid())
		,D."IdentificadorLocal"
		,D."IdSesion"
		,D."IdActividad"
		,D."IdActividadEstado"
		,D."EsReintento"
		,D."TotalEjercicio"
		,D."Semilla"
		,D."DuracionMs"
		,D."FechaInicio"
		,D."FechaFin"
		,TRUE
		,(SELECT auth.uid())::TEXT
		,(SELECT auth.uid())::TEXT
		,NOW()
		,NOW()
	FROM
		UNNEST
		(
			"p_IdentificadorLocal"
			,"p_IdSesion"
			,"p_IdActividad"
			,"p_IdActividadEstado"
			,"p_EsReintento"
			,"p_TotalEjercicio"
			,"p_Semilla"
			,"p_DuracionMs"
			,"p_FechaInicio"
			,"p_FechaFin"
		) AS D
		(
			"IdentificadorLocal"
			,"IdSesion"
			,"IdActividad"
			,"IdActividadEstado"
			,"EsReintento"
			,"TotalEjercicio"
			,"Semilla"
			,"DuracionMs"
			,"FechaInicio"
			,"FechaFin"
		)
	ON CONFLICT ("IdUsuarioAuth", "IdentificadorLocal") DO NOTHING
	RETURNING
		"Id" AS "IdActividadRealizada"
		,"IdentificadorLocal";
$$;

REVOKE EXECUTE ON FUNCTION api."SP_TActividadRealizada_Insertar"(UUID[], BIGINT[], INTEGER[], INTEGER[], BOOLEAN[], INTEGER[], BIGINT[], INTEGER[], TIMESTAMPTZ[], TIMESTAMPTZ[]) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION api."SP_TActividadRealizada_Insertar"(UUID[], BIGINT[], INTEGER[], INTEGER[], BOOLEAN[], INTEGER[], BIGINT[], INTEGER[], TIMESTAMPTZ[], TIMESTAMPTZ[]) TO authenticated;
COMMENT ON FUNCTION api."SP_TActividadRealizada_Insertar"(UUID[], BIGINT[], INTEGER[], INTEGER[], BOOLEAN[], INTEGER[], BIGINT[], INTEGER[], TIMESTAMPTZ[], TIMESTAMPTZ[]) IS 'Registra filas de T_ActividadRealizada del usuario autenticado, un elemento por fila en cada arreglo. Las ya enviadas se omiten.';

-- =============================================
-- Author: Oscar Alonso Cruzalegui Castillo
-- Fecha Creacion: 2026-12-25
-- Descripcion: Id de las filas de T_ActividadRealizada del usuario autenticado, buscadas por los UUID que creo el dispositivo.
-- Parametros entrada: p_IdentificadorLocal: UUID a buscar
-- Excepciones: Ninguna
-- Retorna: IdActividadRealizada, IdentificadorLocal
-- Version: 1.0.0
-- Ejemplo Validacion: SELECT * FROM api."SP_TActividadRealizada_ObtenerPorIdentificadorLocal"('{}');
-- =============================================

CREATE OR REPLACE FUNCTION api."SP_TActividadRealizada_ObtenerPorIdentificadorLocal"
(
	"p_IdentificadorLocal" UUID[]
)
RETURNS TABLE
(
	"IdActividadRealizada" BIGINT
	,"IdentificadorLocal" UUID
)
LANGUAGE sql
STABLE
SECURITY INVOKER
SET search_path = ''
AS $$
	SELECT
		AR."Id" AS "IdActividadRealizada"
		,AR."IdentificadorLocal"
	FROM
		progreso."T_ActividadRealizada" AR
	WHERE
		AR."IdUsuarioAuth" = (SELECT auth.uid())
		AND AR."IdentificadorLocal" = ANY("p_IdentificadorLocal")
		AND AR."Estado" = TRUE
	ORDER BY
		AR."Id";
$$;

REVOKE EXECUTE ON FUNCTION api."SP_TActividadRealizada_ObtenerPorIdentificadorLocal"(UUID[]) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION api."SP_TActividadRealizada_ObtenerPorIdentificadorLocal"(UUID[]) TO authenticated;
COMMENT ON FUNCTION api."SP_TActividadRealizada_ObtenerPorIdentificadorLocal"(UUID[]) IS 'Id de las filas de T_ActividadRealizada del usuario autenticado, buscadas por los UUID que creo el dispositivo.';

-- =============================================
-- Author: Oscar Alonso Cruzalegui Castillo
-- Fecha Creacion: 2026-12-25
-- Descripcion: Historial de actividades del usuario autenticado, para restaurarlo en otro dispositivo.
-- Parametros entrada: p_NumeroPagina: pagina desde 1, p_TamanoPagina: filas por pagina (500: se usa para restaurar el historial en otro dispositivo)
-- Excepciones: Ninguna
-- Retorna: IdActividadRealizada, IdentificadorLocal, IdActividad, IdActividadEstado, EsReintento, TotalEjercicio, Semilla, DuracionMs, FechaInicio, FechaFin
-- Version: 1.0.0
-- Ejemplo Validacion: SELECT * FROM api."SP_TActividadRealizada_ObtenerPaginado"(1, 500);
-- =============================================

CREATE OR REPLACE FUNCTION api."SP_TActividadRealizada_ObtenerPaginado"
(
	"p_NumeroPagina" INTEGER
	,"p_TamanoPagina" INTEGER
)
RETURNS TABLE
(
	"IdActividadRealizada" BIGINT
	,"IdentificadorLocal" UUID
	,"IdActividad" INTEGER
	,"IdActividadEstado" INTEGER
	,"EsReintento" BOOLEAN
	,"TotalEjercicio" INTEGER
	,"Semilla" BIGINT
	,"DuracionMs" INTEGER
	,"FechaInicio" TIMESTAMPTZ
	,"FechaFin" TIMESTAMPTZ
)
LANGUAGE sql
STABLE
SECURITY INVOKER
SET search_path = ''
AS $$
	SELECT
		AR."Id" AS "IdActividadRealizada"
		,AR."IdentificadorLocal"
		,AR."IdActividad"
		,AR."IdActividadEstado"
		,AR."EsReintento"
		,AR."TotalEjercicio"
		,AR."Semilla"
		,AR."DuracionMs"
		,AR."FechaInicio"
		,AR."FechaFin"
	FROM
		progreso."T_ActividadRealizada" AR
	WHERE
		AR."IdUsuarioAuth" = (SELECT auth.uid())
		AND AR."Estado" = TRUE
	ORDER BY
		AR."Id"
	LIMIT "p_TamanoPagina"
	OFFSET ("p_NumeroPagina" - 1) * "p_TamanoPagina";
$$;

REVOKE EXECUTE ON FUNCTION api."SP_TActividadRealizada_ObtenerPaginado"(INTEGER, INTEGER) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION api."SP_TActividadRealizada_ObtenerPaginado"(INTEGER, INTEGER) TO authenticated;
COMMENT ON FUNCTION api."SP_TActividadRealizada_ObtenerPaginado"(INTEGER, INTEGER) IS 'Historial de actividades del usuario autenticado, para restaurarlo en otro dispositivo.';
