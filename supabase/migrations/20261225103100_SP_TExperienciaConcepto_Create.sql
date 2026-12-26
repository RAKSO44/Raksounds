/*
	Objeto: Funciones de catalogo."T_ExperienciaConcepto"
	Tipo de Cambio: CREATE FUNCTION
	Autor: Oscar Alonso Cruzalegui Castillo
	Fecha: 2026-12-25
	Descripcion: Lectura del catalogo T_ExperienciaConcepto.

	Rollback:
	DROP FUNCTION api."SP_TExperienciaConcepto_Obtener"();
*/

-- =============================================
-- Author: Oscar Alonso Cruzalegui Castillo
-- Fecha Creacion: 2026-12-25
-- Descripcion: Filas vigentes del catalogo T_ExperienciaConcepto, para convertir codigos en Id.
-- Parametros entrada: Ninguna
-- Excepciones: Ninguna
-- Retorna: IdExperienciaConcepto, Codigo, Nombre
-- Version: 1.0.0
-- Ejemplo Validacion: SELECT * FROM api."SP_TExperienciaConcepto_Obtener"();
-- =============================================

CREATE OR REPLACE FUNCTION api."SP_TExperienciaConcepto_Obtener"
()
RETURNS TABLE
(
	"IdExperienciaConcepto" INTEGER
	,"Codigo" VARCHAR
	,"Nombre" VARCHAR
)
LANGUAGE sql
STABLE
SECURITY INVOKER
SET search_path = ''
AS $$
	SELECT
		EC."Id" AS "IdExperienciaConcepto"
		,EC."Codigo"
		,EC."Nombre"
	FROM
		catalogo."T_ExperienciaConcepto" EC
	WHERE
		EC."Estado" = TRUE
	ORDER BY
		EC."Id";
$$;

REVOKE EXECUTE ON FUNCTION api."SP_TExperienciaConcepto_Obtener"() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION api."SP_TExperienciaConcepto_Obtener"() TO authenticated;
COMMENT ON FUNCTION api."SP_TExperienciaConcepto_Obtener"() IS 'Filas vigentes del catalogo T_ExperienciaConcepto, para convertir codigos en Id.';
