/*
	Objeto: Funciones de catalogo."T_Actividad"
	Tipo de Cambio: CREATE FUNCTION
	Autor: Oscar Alonso Cruzalegui Castillo
	Fecha: 2026-12-25
	Descripcion: Lectura del catalogo T_Actividad.

	Rollback:
	DROP FUNCTION api."SP_TActividad_Obtener"();
*/

-- =============================================
-- Author: Oscar Alonso Cruzalegui Castillo
-- Fecha Creacion: 2026-12-25
-- Descripcion: Filas vigentes del catalogo T_Actividad, para convertir codigos en Id.
-- Parametros entrada: Ninguna
-- Excepciones: Ninguna
-- Retorna: IdActividad, Codigo, Nombre
-- Version: 1.0.0
-- Ejemplo Validacion: SELECT * FROM api."SP_TActividad_Obtener"();
-- =============================================

CREATE OR REPLACE FUNCTION api."SP_TActividad_Obtener"
()
RETURNS TABLE
(
	"IdActividad" INTEGER
	,"Codigo" VARCHAR
	,"Nombre" VARCHAR
)
LANGUAGE sql
STABLE
SECURITY INVOKER
SET search_path = ''
AS $$
	SELECT
		A."Id" AS "IdActividad"
		,A."Codigo"
		,A."Nombre"
	FROM
		catalogo."T_Actividad" A
	WHERE
		A."Estado" = TRUE
	ORDER BY
		A."Id";
$$;

REVOKE EXECUTE ON FUNCTION api."SP_TActividad_Obtener"() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION api."SP_TActividad_Obtener"() TO authenticated;
COMMENT ON FUNCTION api."SP_TActividad_Obtener"() IS 'Filas vigentes del catalogo T_Actividad, para convertir codigos en Id.';
