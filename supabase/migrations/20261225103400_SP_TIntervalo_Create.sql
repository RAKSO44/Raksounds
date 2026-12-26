/*
	Objeto: Funciones de catalogo."T_Intervalo"
	Tipo de Cambio: CREATE FUNCTION
	Autor: Oscar Alonso Cruzalegui Castillo
	Fecha: 2026-12-25
	Descripcion: Lectura del catalogo T_Intervalo.

	Rollback:
	DROP FUNCTION api."SP_TIntervalo_Obtener"();
*/

-- =============================================
-- Author: Oscar Alonso Cruzalegui Castillo
-- Fecha Creacion: 2026-12-25
-- Descripcion: Filas vigentes del catalogo T_Intervalo, para convertir codigos en Id.
-- Parametros entrada: Ninguna
-- Excepciones: Ninguna
-- Retorna: IdIntervalo, Codigo, Nombre
-- Version: 1.0.0
-- Ejemplo Validacion: SELECT * FROM api."SP_TIntervalo_Obtener"();
-- =============================================

CREATE OR REPLACE FUNCTION api."SP_TIntervalo_Obtener"
()
RETURNS TABLE
(
	"IdIntervalo" INTEGER
	,"Codigo" VARCHAR
	,"Nombre" VARCHAR
)
LANGUAGE sql
STABLE
SECURITY INVOKER
SET search_path = ''
AS $$
	SELECT
		I."Id" AS "IdIntervalo"
		,I."Codigo"
		,I."Nombre"
	FROM
		catalogo."T_Intervalo" I
	WHERE
		I."Estado" = TRUE
	ORDER BY
		I."Id";
$$;

REVOKE EXECUTE ON FUNCTION api."SP_TIntervalo_Obtener"() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION api."SP_TIntervalo_Obtener"() TO authenticated;
COMMENT ON FUNCTION api."SP_TIntervalo_Obtener"() IS 'Filas vigentes del catalogo T_Intervalo, para convertir codigos en Id.';
