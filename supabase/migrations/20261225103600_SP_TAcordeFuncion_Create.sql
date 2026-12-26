/*
	Objeto: Funciones de catalogo."T_AcordeFuncion"
	Tipo de Cambio: CREATE FUNCTION
	Autor: Oscar Alonso Cruzalegui Castillo
	Fecha: 2026-12-25
	Descripcion: Lectura del catalogo T_AcordeFuncion.

	Rollback:
	DROP FUNCTION api."SP_TAcordeFuncion_Obtener"();
*/

-- =============================================
-- Author: Oscar Alonso Cruzalegui Castillo
-- Fecha Creacion: 2026-12-25
-- Descripcion: Filas vigentes del catalogo T_AcordeFuncion, para convertir codigos en Id.
-- Parametros entrada: Ninguna
-- Excepciones: Ninguna
-- Retorna: IdAcordeFuncion, Codigo, Nombre
-- Version: 1.0.0
-- Ejemplo Validacion: SELECT * FROM api."SP_TAcordeFuncion_Obtener"();
-- =============================================

CREATE OR REPLACE FUNCTION api."SP_TAcordeFuncion_Obtener"
()
RETURNS TABLE
(
	"IdAcordeFuncion" INTEGER
	,"Codigo" VARCHAR
	,"Nombre" VARCHAR
)
LANGUAGE sql
STABLE
SECURITY INVOKER
SET search_path = ''
AS $$
	SELECT
		AF."Id" AS "IdAcordeFuncion"
		,AF."Codigo"
		,AF."Nombre"
	FROM
		catalogo."T_AcordeFuncion" AF
	WHERE
		AF."Estado" = TRUE
	ORDER BY
		AF."Id";
$$;

REVOKE EXECUTE ON FUNCTION api."SP_TAcordeFuncion_Obtener"() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION api."SP_TAcordeFuncion_Obtener"() TO authenticated;
COMMENT ON FUNCTION api."SP_TAcordeFuncion_Obtener"() IS 'Filas vigentes del catalogo T_AcordeFuncion, para convertir codigos en Id.';
