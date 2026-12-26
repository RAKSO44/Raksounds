/*
	Objeto: Funciones de catalogo."T_Plataforma"
	Tipo de Cambio: CREATE FUNCTION
	Autor: Oscar Alonso Cruzalegui Castillo
	Fecha: 2026-12-25
	Descripcion: Lectura del catalogo T_Plataforma.

	Rollback:
	DROP FUNCTION api."SP_TPlataforma_Obtener"();
*/

-- =============================================
-- Author: Oscar Alonso Cruzalegui Castillo
-- Fecha Creacion: 2026-12-25
-- Descripcion: Filas vigentes del catalogo T_Plataforma, para convertir codigos en Id.
-- Parametros entrada: Ninguna
-- Excepciones: Ninguna
-- Retorna: IdPlataforma, Codigo, Nombre
-- Version: 1.0.0
-- Ejemplo Validacion: SELECT * FROM api."SP_TPlataforma_Obtener"();
-- =============================================

CREATE OR REPLACE FUNCTION api."SP_TPlataforma_Obtener"
()
RETURNS TABLE
(
	"IdPlataforma" INTEGER
	,"Codigo" VARCHAR
	,"Nombre" VARCHAR
)
LANGUAGE sql
STABLE
SECURITY INVOKER
SET search_path = ''
AS $$
	SELECT
		P."Id" AS "IdPlataforma"
		,P."Codigo"
		,P."Nombre"
	FROM
		catalogo."T_Plataforma" P
	WHERE
		P."Estado" = TRUE
	ORDER BY
		P."Id";
$$;

REVOKE EXECUTE ON FUNCTION api."SP_TPlataforma_Obtener"() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION api."SP_TPlataforma_Obtener"() TO authenticated;
COMMENT ON FUNCTION api."SP_TPlataforma_Obtener"() IS 'Filas vigentes del catalogo T_Plataforma, para convertir codigos en Id.';
