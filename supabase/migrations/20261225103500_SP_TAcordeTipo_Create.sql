/*
	Objeto: Funciones de catalogo."T_AcordeTipo"
	Tipo de Cambio: CREATE FUNCTION
	Autor: Oscar Alonso Cruzalegui Castillo
	Fecha: 2026-12-25
	Descripcion: Lectura del catalogo T_AcordeTipo.

	Rollback:
	DROP FUNCTION api."SP_TAcordeTipo_Obtener"();
*/

-- =============================================
-- Author: Oscar Alonso Cruzalegui Castillo
-- Fecha Creacion: 2026-12-25
-- Descripcion: Filas vigentes del catalogo T_AcordeTipo, para convertir codigos en Id.
-- Parametros entrada: Ninguna
-- Excepciones: Ninguna
-- Retorna: IdAcordeTipo, Codigo, Nombre
-- Version: 1.0.0
-- Ejemplo Validacion: SELECT * FROM api."SP_TAcordeTipo_Obtener"();
-- =============================================

CREATE OR REPLACE FUNCTION api."SP_TAcordeTipo_Obtener"
()
RETURNS TABLE
(
	"IdAcordeTipo" INTEGER
	,"Codigo" VARCHAR
	,"Nombre" VARCHAR
)
LANGUAGE sql
STABLE
SECURITY INVOKER
SET search_path = ''
AS $$
	SELECT
		AT."Id" AS "IdAcordeTipo"
		,AT."Codigo"
		,AT."Nombre"
	FROM
		catalogo."T_AcordeTipo" AT
	WHERE
		AT."Estado" = TRUE
	ORDER BY
		AT."Id";
$$;

REVOKE EXECUTE ON FUNCTION api."SP_TAcordeTipo_Obtener"() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION api."SP_TAcordeTipo_Obtener"() TO authenticated;
COMMENT ON FUNCTION api."SP_TAcordeTipo_Obtener"() IS 'Filas vigentes del catalogo T_AcordeTipo, para convertir codigos en Id.';
