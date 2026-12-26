/*
	Objeto: Funciones de usuario."T_UsuarioInstrumento"
	Tipo de Cambio: CREATE FUNCTION
	Autor: Oscar Alonso Cruzalegui Castillo
	Fecha: 2026-12-25
	Descripcion: Instrumentos del usuario. Para guardar una seleccion se llama a Insertar y despues a Actualizar, con la misma lista.

	Rollback:
	DROP FUNCTION api."SP_TUsuarioInstrumento_Insertar"(INTEGER[]);
	DROP FUNCTION api."SP_TUsuarioInstrumento_Actualizar"(INTEGER[]);
	DROP FUNCTION api."SP_TUsuarioInstrumento_Obtener"();
*/

-- =============================================
-- Author: Oscar Alonso Cruzalegui Castillo
-- Fecha Creacion: 2026-12-25
-- Descripcion: Anade los instrumentos de la lista que el usuario autenticado nunca habia marcado. Los demas se omiten.
-- Parametros entrada: p_IdInstrumento: instrumentos marcados
-- Excepciones: Ninguna
-- Retorna: IdUsuarioInstrumento
-- Version: 1.0.0
-- Ejemplo Validacion: SELECT * FROM api."SP_TUsuarioInstrumento_Insertar"('{}');
-- =============================================

CREATE OR REPLACE FUNCTION api."SP_TUsuarioInstrumento_Insertar"
(
	"p_IdInstrumento" INTEGER[]
)
RETURNS TABLE
(
	"IdUsuarioInstrumento" INTEGER
)
LANGUAGE sql
VOLATILE
SECURITY INVOKER
SET search_path = ''
AS $$
	INSERT INTO usuario."T_UsuarioInstrumento"
	(
		"IdUsuarioAuth"
		,"IdInstrumento"
		,"Estado"
		,"UsuarioCreacion"
		,"UsuarioModificacion"
		,"FechaCreacion"
		,"FechaModificacion"
	)
	SELECT
		(SELECT auth.uid())
		,D."IdInstrumento"
		,TRUE
		,(SELECT auth.uid())::TEXT
		,(SELECT auth.uid())::TEXT
		,NOW()
		,NOW()
	FROM
		UNNEST("p_IdInstrumento") AS D ("IdInstrumento")
	ON CONFLICT ("IdUsuarioAuth", "IdInstrumento") DO NOTHING
	RETURNING
		"Id" AS "IdUsuarioInstrumento";
$$;

REVOKE EXECUTE ON FUNCTION api."SP_TUsuarioInstrumento_Insertar"(INTEGER[]) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION api."SP_TUsuarioInstrumento_Insertar"(INTEGER[]) TO authenticated;
COMMENT ON FUNCTION api."SP_TUsuarioInstrumento_Insertar"(INTEGER[]) IS 'Anade los instrumentos de la lista que el usuario autenticado nunca habia marcado. Los demas se omiten.';

-- =============================================
-- Author: Oscar Alonso Cruzalegui Castillo
-- Fecha Creacion: 2026-12-25
-- Descripcion: Deja vigentes solo los instrumentos de la lista y da de baja el resto. Toca unicamente las filas que cambian.
-- Parametros entrada: p_IdInstrumento: instrumentos marcados; vacio los quita todos
-- Excepciones: Ninguna
-- Retorna: IdUsuarioInstrumento
-- Version: 1.0.0
-- Ejemplo Validacion: SELECT * FROM api."SP_TUsuarioInstrumento_Actualizar"('{}');
-- =============================================

CREATE OR REPLACE FUNCTION api."SP_TUsuarioInstrumento_Actualizar"
(
	"p_IdInstrumento" INTEGER[]
)
RETURNS TABLE
(
	"IdUsuarioInstrumento" INTEGER
)
LANGUAGE sql
VOLATILE
SECURITY INVOKER
SET search_path = ''
AS $$
	UPDATE usuario."T_UsuarioInstrumento" UI
	SET
		"Estado" = (UI."IdInstrumento" = ANY("p_IdInstrumento"))
		,"UsuarioModificacion" = (SELECT auth.uid())::TEXT
		,"FechaModificacion" = NOW()
	WHERE
		UI."IdUsuarioAuth" = (SELECT auth.uid())
		AND UI."Estado" <> (UI."IdInstrumento" = ANY("p_IdInstrumento"))
	RETURNING
		UI."Id" AS "IdUsuarioInstrumento";
$$;

REVOKE EXECUTE ON FUNCTION api."SP_TUsuarioInstrumento_Actualizar"(INTEGER[]) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION api."SP_TUsuarioInstrumento_Actualizar"(INTEGER[]) TO authenticated;
COMMENT ON FUNCTION api."SP_TUsuarioInstrumento_Actualizar"(INTEGER[]) IS 'Deja vigentes solo los instrumentos de la lista y da de baja el resto. Toca unicamente las filas que cambian.';

-- =============================================
-- Author: Oscar Alonso Cruzalegui Castillo
-- Fecha Creacion: 2026-12-25
-- Descripcion: Instrumentos marcados por el usuario autenticado.
-- Parametros entrada: Ninguna
-- Excepciones: Ninguna
-- Retorna: IdUsuarioInstrumento, IdInstrumento
-- Version: 1.0.0
-- Ejemplo Validacion: SELECT * FROM api."SP_TUsuarioInstrumento_Obtener"();
-- =============================================

CREATE OR REPLACE FUNCTION api."SP_TUsuarioInstrumento_Obtener"
()
RETURNS TABLE
(
	"IdUsuarioInstrumento" INTEGER
	,"IdInstrumento" INTEGER
)
LANGUAGE sql
STABLE
SECURITY INVOKER
SET search_path = ''
AS $$
	SELECT
		UI."Id" AS "IdUsuarioInstrumento"
		,UI."IdInstrumento"
	FROM
		usuario."T_UsuarioInstrumento" UI
	WHERE
		UI."IdUsuarioAuth" = (SELECT auth.uid())
		AND UI."Estado" = TRUE
	ORDER BY
		UI."Id";
$$;

REVOKE EXECUTE ON FUNCTION api."SP_TUsuarioInstrumento_Obtener"() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION api."SP_TUsuarioInstrumento_Obtener"() TO authenticated;
COMMENT ON FUNCTION api."SP_TUsuarioInstrumento_Obtener"() IS 'Instrumentos marcados por el usuario autenticado.';
