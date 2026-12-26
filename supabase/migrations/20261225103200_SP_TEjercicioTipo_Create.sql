/*
	Objeto: Funciones de catalogo."T_EjercicioTipo"
	Tipo de Cambio: CREATE FUNCTION
	Autor: Oscar Alonso Cruzalegui Castillo
	Fecha: 2026-12-25
	Descripcion: Lectura del catalogo T_EjercicioTipo.

	Rollback:
	DROP FUNCTION api."SP_TEjercicioTipo_Obtener"();
*/

-- =============================================
-- Author: Oscar Alonso Cruzalegui Castillo
-- Fecha Creacion: 2026-12-25
-- Descripcion: Filas vigentes del catalogo T_EjercicioTipo, para convertir codigos en Id.
-- Parametros entrada: Ninguna
-- Excepciones: Ninguna
-- Retorna: IdEjercicioTipo, Codigo, Nombre
-- Version: 1.0.0
-- Ejemplo Validacion: SELECT * FROM api."SP_TEjercicioTipo_Obtener"();
-- =============================================

CREATE OR REPLACE FUNCTION api."SP_TEjercicioTipo_Obtener"
()
RETURNS TABLE
(
	"IdEjercicioTipo" INTEGER
	,"Codigo" VARCHAR
	,"Nombre" VARCHAR
)
LANGUAGE sql
STABLE
SECURITY INVOKER
SET search_path = ''
AS $$
	SELECT
		ET."Id" AS "IdEjercicioTipo"
		,ET."Codigo"
		,ET."Nombre"
	FROM
		catalogo."T_EjercicioTipo" ET
	WHERE
		ET."Estado" = TRUE
	ORDER BY
		ET."Id";
$$;

REVOKE EXECUTE ON FUNCTION api."SP_TEjercicioTipo_Obtener"() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION api."SP_TEjercicioTipo_Obtener"() TO authenticated;
COMMENT ON FUNCTION api."SP_TEjercicioTipo_Obtener"() IS 'Filas vigentes del catalogo T_EjercicioTipo, para convertir codigos en Id.';
