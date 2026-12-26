/*
	Objeto: Funciones de progreso."T_Experiencia"
	Tipo de Cambio: CREATE FUNCTION
	Autor: Oscar Alonso Cruzalegui Castillo
	Fecha: 2026-12-25
	Descripcion: Escritura y lectura de la experiencia.

	Rollback:
	DROP FUNCTION api."SP_TExperiencia_Insertar"(BIGINT[], INTEGER[], INTEGER[]);
	DROP FUNCTION api."SP_ExperienciaObtenerPaginado"(INTEGER, INTEGER);
*/

-- =============================================
-- Author: Oscar Alonso Cruzalegui Castillo
-- Fecha Creacion: 2026-12-25
-- Descripcion: Registra filas de T_Experiencia del usuario autenticado, un elemento por fila en cada arreglo. Las ya enviadas se omiten.
-- Parametros entrada: p_IdActividadRealizada: actividad, p_IdExperienciaConcepto: por que se ganaron, p_Puntos: puntos
-- Excepciones: Ninguna
-- Retorna: IdExperiencia, IdActividadRealizada
-- Version: 1.0.0
-- Ejemplo Validacion: SELECT * FROM api."SP_TExperiencia_Insertar"('{}', '{}', '{}');
-- =============================================

CREATE OR REPLACE FUNCTION api."SP_TExperiencia_Insertar"
(
	"p_IdActividadRealizada" BIGINT[]
	,"p_IdExperienciaConcepto" INTEGER[]
	,"p_Puntos" INTEGER[]
)
RETURNS TABLE
(
	"IdExperiencia" BIGINT
	,"IdActividadRealizada" BIGINT
)
LANGUAGE sql
VOLATILE
SECURITY INVOKER
SET search_path = ''
AS $$
	INSERT INTO progreso."T_Experiencia"
	(
		"IdActividadRealizada"
		,"IdExperienciaConcepto"
		,"Puntos"
		,"Estado"
		,"UsuarioCreacion"
		,"UsuarioModificacion"
		,"FechaCreacion"
		,"FechaModificacion"
	)
	SELECT
		D."IdActividadRealizada"
		,D."IdExperienciaConcepto"
		,D."Puntos"
		,TRUE
		,(SELECT auth.uid())::TEXT
		,(SELECT auth.uid())::TEXT
		,NOW()
		,NOW()
	FROM
		UNNEST
		(
			"p_IdActividadRealizada"
			,"p_IdExperienciaConcepto"
			,"p_Puntos"
		) AS D
		(
			"IdActividadRealizada"
			,"IdExperienciaConcepto"
			,"Puntos"
		)
	ON CONFLICT ("IdActividadRealizada", "IdExperienciaConcepto") DO NOTHING
	RETURNING
		"Id" AS "IdExperiencia"
		,"IdActividadRealizada";
$$;

REVOKE EXECUTE ON FUNCTION api."SP_TExperiencia_Insertar"(BIGINT[], INTEGER[], INTEGER[]) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION api."SP_TExperiencia_Insertar"(BIGINT[], INTEGER[], INTEGER[]) TO authenticated;
COMMENT ON FUNCTION api."SP_TExperiencia_Insertar"(BIGINT[], INTEGER[], INTEGER[]) IS 'Registra filas de T_Experiencia del usuario autenticado, un elemento por fila en cada arreglo. Las ya enviadas se omiten.';

-- =============================================
-- Author: Oscar Alonso Cruzalegui Castillo
-- Fecha Creacion: 2026-12-25
-- Descripcion: Experiencia del usuario autenticado, para restaurarla en otro dispositivo.
-- Parametros entrada: p_NumeroPagina: pagina desde 1, p_TamanoPagina: filas por pagina (500: se usa para restaurar el historial en otro dispositivo)
-- Excepciones: Ninguna
-- Retorna: IdExperiencia, IdActividadRealizada, IdExperienciaConcepto, Puntos
-- Version: 1.0.0
-- Ejemplo Validacion: SELECT * FROM api."SP_ExperienciaObtenerPaginado"(1, 500);
-- =============================================

CREATE OR REPLACE FUNCTION api."SP_ExperienciaObtenerPaginado"
(
	"p_NumeroPagina" INTEGER
	,"p_TamanoPagina" INTEGER
)
RETURNS TABLE
(
	"IdExperiencia" BIGINT
	,"IdActividadRealizada" BIGINT
	,"IdExperienciaConcepto" INTEGER
	,"Puntos" INTEGER
)
LANGUAGE sql
STABLE
SECURITY INVOKER
SET search_path = ''
AS $$
	SELECT
		E."Id" AS "IdExperiencia"
		,E."IdActividadRealizada"
		,E."IdExperienciaConcepto"
		,E."Puntos"
	FROM
		progreso."T_Experiencia" E
	INNER JOIN progreso."T_ActividadRealizada" AR ON AR."Id" = E."IdActividadRealizada"
	WHERE
		AR."IdUsuarioAuth" = (SELECT auth.uid())
		AND AR."Estado" = TRUE
		AND E."Estado" = TRUE
	ORDER BY
		E."Id"
	LIMIT "p_TamanoPagina"
	OFFSET ("p_NumeroPagina" - 1) * "p_TamanoPagina";
$$;

REVOKE EXECUTE ON FUNCTION api."SP_ExperienciaObtenerPaginado"(INTEGER, INTEGER) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION api."SP_ExperienciaObtenerPaginado"(INTEGER, INTEGER) TO authenticated;
COMMENT ON FUNCTION api."SP_ExperienciaObtenerPaginado"(INTEGER, INTEGER) IS 'Experiencia del usuario autenticado, para restaurarla en otro dispositivo.';
