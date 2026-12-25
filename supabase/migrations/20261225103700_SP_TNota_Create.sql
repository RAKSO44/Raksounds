/*
	Objeto: Funciones de catalogo."T_Nota"
	Tipo de Cambio: CREATE FUNCTION
	Autor: Oscar Alonso Cruzalegui Castillo
	Fecha: 2026-12-25
	Descripcion: Lectura del catalogo T_Nota.

	Rollback:
	DROP FUNCTION api."SP_TNota_Obtener"();
*/

-- =============================================
-- Author: Oscar Alonso Cruzalegui Castillo
-- Fecha Creacion: 2026-12-25
-- Descripcion: Filas vigentes del catalogo T_Nota, para convertir codigos en Id.
-- Parametros entrada: Ninguna
-- Excepciones: Ninguna
-- Retorna: IdNota, Codigo, Nombre
-- Version: 1.0.0
-- Ejemplo Validacion: SELECT * FROM api."SP_TNota_Obtener"();
-- =============================================

CREATE OR REPLACE FUNCTION api."SP_TNota_Obtener"
()
RETURNS TABLE
(
	"IdNota" INTEGER
	,"Codigo" VARCHAR
	,"Nombre" VARCHAR
)
LANGUAGE sql
STABLE
SECURITY INVOKER
SET search_path = ''
AS $$
	SELECT
		N."Id" AS "IdNota"
		,N."Codigo"
		,N."Nombre"
	FROM
		catalogo."T_Nota" N
	WHERE
		N."Estado" = TRUE
	ORDER BY
		N."Id";
$$;

REVOKE EXECUTE ON FUNCTION api."SP_TNota_Obtener"() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION api."SP_TNota_Obtener"() TO authenticated;
COMMENT ON FUNCTION api."SP_TNota_Obtener"() IS 'Filas vigentes del catalogo T_Nota, para convertir codigos en Id.';
