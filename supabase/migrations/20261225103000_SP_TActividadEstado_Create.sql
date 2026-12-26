/*
	Objeto: Funciones de catalogo."T_ActividadEstado"
	Tipo de Cambio: CREATE FUNCTION
	Autor: Oscar Alonso Cruzalegui Castillo
	Fecha: 2026-12-25
	Descripcion: Lectura del catalogo T_ActividadEstado.

	Rollback:
	DROP FUNCTION api."SP_TActividadEstado_Obtener"();
*/

-- =============================================
-- Author: Oscar Alonso Cruzalegui Castillo
-- Fecha Creacion: 2026-12-25
-- Descripcion: Filas vigentes del catalogo T_ActividadEstado, para convertir codigos en Id.
-- Parametros entrada: Ninguna
-- Excepciones: Ninguna
-- Retorna: IdActividadEstado, Codigo, Nombre
-- Version: 1.0.0
-- Ejemplo Validacion: SELECT * FROM api."SP_TActividadEstado_Obtener"();
-- =============================================

CREATE OR REPLACE FUNCTION api."SP_TActividadEstado_Obtener"
()
RETURNS TABLE
(
	"IdActividadEstado" INTEGER
	,"Codigo" VARCHAR
	,"Nombre" VARCHAR
)
LANGUAGE sql
STABLE
SECURITY INVOKER
SET search_path = ''
AS $$
	SELECT
		AE."Id" AS "IdActividadEstado"
		,AE."Codigo"
		,AE."Nombre"
	FROM
		catalogo."T_ActividadEstado" AE
	WHERE
		AE."Estado" = TRUE
	ORDER BY
		AE."Id";
$$;

REVOKE EXECUTE ON FUNCTION api."SP_TActividadEstado_Obtener"() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION api."SP_TActividadEstado_Obtener"() TO authenticated;
COMMENT ON FUNCTION api."SP_TActividadEstado_Obtener"() IS 'Filas vigentes del catalogo T_ActividadEstado, para convertir codigos en Id.';
