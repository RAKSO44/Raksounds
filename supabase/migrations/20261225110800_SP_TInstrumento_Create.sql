/*
	Objeto: Funciones de catalogo."T_Instrumento"
	Tipo de Cambio: CREATE FUNCTION
	Autor: Oscar Alonso Cruzalegui Castillo
	Fecha: 2026-12-25
	Descripcion: Lectura del catalogo T_Instrumento.

	Rollback:
	DROP FUNCTION api."SP_TInstrumento_Obtener"();
*/

-- =============================================
-- Author: Oscar Alonso Cruzalegui Castillo
-- Fecha Creacion: 2026-12-25
-- Descripcion: Instrumentos vigentes que se pueden marcar en el perfil.
-- Parametros entrada: Ninguna
-- Excepciones: Ninguna
-- Retorna: IdInstrumento, Codigo, Nombre, Orden
-- Version: 1.0.0
-- Ejemplo Validacion: SELECT * FROM api."SP_TInstrumento_Obtener"();
-- =============================================

CREATE OR REPLACE FUNCTION api."SP_TInstrumento_Obtener"
()
RETURNS TABLE
(
	"IdInstrumento" INTEGER
	,"Codigo" VARCHAR
	,"Nombre" VARCHAR
	,"Orden" INTEGER
)
LANGUAGE sql
STABLE
SECURITY INVOKER
SET search_path = ''
AS $$
	SELECT
		I."Id" AS "IdInstrumento"
		,I."Codigo"
		,I."Nombre"
		,I."Orden"
	FROM
		catalogo."T_Instrumento" I
	WHERE
		I."Estado" = TRUE
	ORDER BY
		I."Id";
$$;

REVOKE EXECUTE ON FUNCTION api."SP_TInstrumento_Obtener"() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION api."SP_TInstrumento_Obtener"() TO authenticated;
COMMENT ON FUNCTION api."SP_TInstrumento_Obtener"() IS 'Instrumentos vigentes que se pueden marcar en el perfil.';
