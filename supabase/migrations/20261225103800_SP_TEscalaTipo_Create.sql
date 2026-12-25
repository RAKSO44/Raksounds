/*
	Objeto: Funciones de catalogo."T_EscalaTipo"
	Tipo de Cambio: CREATE FUNCTION
	Autor: Oscar Alonso Cruzalegui Castillo
	Fecha: 2026-12-25
	Descripcion: Lectura del catalogo T_EscalaTipo.

	Rollback:
	DROP FUNCTION api."SP_TEscalaTipo_Obtener"();
*/

-- =============================================
-- Author: Oscar Alonso Cruzalegui Castillo
-- Fecha Creacion: 2026-12-25
-- Descripcion: Filas vigentes del catalogo T_EscalaTipo, para convertir codigos en Id.
-- Parametros entrada: Ninguna
-- Excepciones: Ninguna
-- Retorna: IdEscalaTipo, Codigo, Nombre
-- Version: 1.0.0
-- Ejemplo Validacion: SELECT * FROM api."SP_TEscalaTipo_Obtener"();
-- =============================================

CREATE OR REPLACE FUNCTION api."SP_TEscalaTipo_Obtener"
()
RETURNS TABLE
(
	"IdEscalaTipo" INTEGER
	,"Codigo" VARCHAR
	,"Nombre" VARCHAR
)
LANGUAGE sql
STABLE
SECURITY INVOKER
SET search_path = ''
AS $$
	SELECT
		ET."Id" AS "IdEscalaTipo"
		,ET."Codigo"
		,ET."Nombre"
	FROM
		catalogo."T_EscalaTipo" ET
	WHERE
		ET."Estado" = TRUE
	ORDER BY
		ET."Id";
$$;

REVOKE EXECUTE ON FUNCTION api."SP_TEscalaTipo_Obtener"() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION api."SP_TEscalaTipo_Obtener"() TO authenticated;
COMMENT ON FUNCTION api."SP_TEscalaTipo_Obtener"() IS 'Filas vigentes del catalogo T_EscalaTipo, para convertir codigos en Id.';
