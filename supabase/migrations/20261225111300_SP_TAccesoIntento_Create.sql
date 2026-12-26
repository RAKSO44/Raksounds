/*
	Objeto: Funciones de usuario."T_AccesoIntento"
	Tipo de Cambio: CREATE FUNCTION
	Autor: Oscar Alonso Cruzalegui Castillo
	Fecha: 2026-12-25
	Descripcion: Contador de fallos y pausas. Todas son solo para la Edge Function, que decide cuanto dura cada pausa.

	Rollback:
	DROP FUNCTION api."SP_TAccesoIntento_Insertar"(UUID, INTEGER, TIMESTAMPTZ);
	DROP FUNCTION api."SP_TAccesoIntento_ObtenerPorIdUsuarioAuth"(UUID);
	DROP FUNCTION api."SP_TAccesoIntento_ActualizarIncremento"(UUID);
	DROP FUNCTION api."SP_TAccesoIntento_ActualizarFechaFinPausa"(UUID, TIMESTAMPTZ);
	DROP FUNCTION api."SP_TAccesoIntento_ActualizarReinicio"(UUID, INTEGER, TIMESTAMPTZ);
*/

-- =============================================
-- Author: Oscar Alonso Cruzalegui Castillo
-- Fecha Creacion: 2026-12-25
-- Descripcion: Crea el contador de una cuenta recien registrada. Solo Edge Function.
-- Parametros entrada: p_IdUsuarioAuth: usuario, p_TotalFallo: fallos iniciales (0), p_FechaFinPausa: fin de la pausa (ahora: sin pausa)
-- Excepciones: Ninguna
-- Retorna: IdAccesoIntento
-- Version: 1.0.0
-- Ejemplo Validacion: SELECT * FROM api."SP_TAccesoIntento_Insertar"('00000000-0000-0000-0000-000000000000', 0, NOW());
-- =============================================

CREATE OR REPLACE FUNCTION api."SP_TAccesoIntento_Insertar"
(
	"p_IdUsuarioAuth" UUID
	,"p_TotalFallo" INTEGER
	,"p_FechaFinPausa" TIMESTAMPTZ
)
RETURNS TABLE
(
	"IdAccesoIntento" INTEGER
)
LANGUAGE sql
VOLATILE
SECURITY INVOKER
SET search_path = ''
AS $$
	INSERT INTO usuario."T_AccesoIntento"
	(
		"IdUsuarioAuth"
		,"TotalFallo"
		,"FechaFinPausa"
		,"Estado"
		,"UsuarioCreacion"
		,"UsuarioModificacion"
		,"FechaCreacion"
		,"FechaModificacion"
	)
	VALUES
	(
		"p_IdUsuarioAuth"
		,"p_TotalFallo"
		,"p_FechaFinPausa"
		,TRUE
		,"p_IdUsuarioAuth"::TEXT
		,"p_IdUsuarioAuth"::TEXT
		,NOW()
		,NOW()
	)
	RETURNING
		"Id" AS "IdAccesoIntento";
$$;

REVOKE EXECUTE ON FUNCTION api."SP_TAccesoIntento_Insertar"(UUID, INTEGER, TIMESTAMPTZ) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION api."SP_TAccesoIntento_Insertar"(UUID, INTEGER, TIMESTAMPTZ) TO service_role;
COMMENT ON FUNCTION api."SP_TAccesoIntento_Insertar"(UUID, INTEGER, TIMESTAMPTZ) IS 'Crea el contador de una cuenta recien registrada. Solo Edge Function.';

-- =============================================
-- Author: Oscar Alonso Cruzalegui Castillo
-- Fecha Creacion: 2026-12-25
-- Descripcion: Fallos seguidos y fin de la pausa de una cuenta. Solo Edge Function.
-- Parametros entrada: p_IdUsuarioAuth: usuario
-- Excepciones: Ninguna
-- Retorna: IdAccesoIntento, TotalFallo, FechaFinPausa
-- Version: 1.0.0
-- Ejemplo Validacion: SELECT * FROM api."SP_TAccesoIntento_ObtenerPorIdUsuarioAuth"('00000000-0000-0000-0000-000000000000');
-- =============================================

CREATE OR REPLACE FUNCTION api."SP_TAccesoIntento_ObtenerPorIdUsuarioAuth"
(
	"p_IdUsuarioAuth" UUID
)
RETURNS TABLE
(
	"IdAccesoIntento" INTEGER
	,"TotalFallo" INTEGER
	,"FechaFinPausa" TIMESTAMPTZ
)
LANGUAGE sql
STABLE
SECURITY INVOKER
SET search_path = ''
AS $$
	SELECT
		AI."Id" AS "IdAccesoIntento"
		,AI."TotalFallo"
		,AI."FechaFinPausa"
	FROM
		usuario."T_AccesoIntento" AI
	WHERE
		AI."IdUsuarioAuth" = "p_IdUsuarioAuth"
		AND AI."Estado" = TRUE
	ORDER BY
		AI."Id";
$$;

REVOKE EXECUTE ON FUNCTION api."SP_TAccesoIntento_ObtenerPorIdUsuarioAuth"(UUID) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION api."SP_TAccesoIntento_ObtenerPorIdUsuarioAuth"(UUID) TO service_role;
COMMENT ON FUNCTION api."SP_TAccesoIntento_ObtenerPorIdUsuarioAuth"(UUID) IS 'Fallos seguidos y fin de la pausa de una cuenta. Solo Edge Function.';

-- =============================================
-- Author: Oscar Alonso Cruzalegui Castillo
-- Fecha Creacion: 2026-12-25
-- Descripcion: Suma un fallo y devuelve el total. Sumar dentro de la base evita perder fallos simultaneos. Solo Edge Function.
-- Parametros entrada: p_IdUsuarioAuth: usuario
-- Excepciones: Ninguna
-- Retorna: IdAccesoIntento, TotalFallo
-- Version: 1.0.0
-- Ejemplo Validacion: SELECT * FROM api."SP_TAccesoIntento_ActualizarIncremento"('00000000-0000-0000-0000-000000000000');
-- =============================================

CREATE OR REPLACE FUNCTION api."SP_TAccesoIntento_ActualizarIncremento"
(
	"p_IdUsuarioAuth" UUID
)
RETURNS TABLE
(
	"IdAccesoIntento" INTEGER
	,"TotalFallo" INTEGER
)
LANGUAGE sql
VOLATILE
SECURITY INVOKER
SET search_path = ''
AS $$
	UPDATE usuario."T_AccesoIntento" AI
	SET
		"TotalFallo" = AI."TotalFallo" + 1
		,"UsuarioModificacion" = "p_IdUsuarioAuth"::TEXT
		,"FechaModificacion" = NOW()
	WHERE
		AI."IdUsuarioAuth" = "p_IdUsuarioAuth"
	RETURNING
		AI."Id" AS "IdAccesoIntento"
		,AI."TotalFallo";
$$;

REVOKE EXECUTE ON FUNCTION api."SP_TAccesoIntento_ActualizarIncremento"(UUID) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION api."SP_TAccesoIntento_ActualizarIncremento"(UUID) TO service_role;
COMMENT ON FUNCTION api."SP_TAccesoIntento_ActualizarIncremento"(UUID) IS 'Suma un fallo y devuelve el total. Sumar dentro de la base evita perder fallos simultaneos. Solo Edge Function.';

-- =============================================
-- Author: Oscar Alonso Cruzalegui Castillo
-- Fecha Creacion: 2026-12-25
-- Descripcion: Fija hasta cuando dura la pausa de una cuenta. Solo Edge Function.
-- Parametros entrada: p_IdUsuarioAuth: usuario, p_FechaFinPausa: fin de la pausa
-- Excepciones: Ninguna
-- Retorna: IdAccesoIntento
-- Version: 1.0.0
-- Ejemplo Validacion: SELECT * FROM api."SP_TAccesoIntento_ActualizarFechaFinPausa"('00000000-0000-0000-0000-000000000000', NOW());
-- =============================================

CREATE OR REPLACE FUNCTION api."SP_TAccesoIntento_ActualizarFechaFinPausa"
(
	"p_IdUsuarioAuth" UUID
	,"p_FechaFinPausa" TIMESTAMPTZ
)
RETURNS TABLE
(
	"IdAccesoIntento" INTEGER
)
LANGUAGE sql
VOLATILE
SECURITY INVOKER
SET search_path = ''
AS $$
	UPDATE usuario."T_AccesoIntento" AI
	SET
		"FechaFinPausa" = "p_FechaFinPausa"
		,"UsuarioModificacion" = "p_IdUsuarioAuth"::TEXT
		,"FechaModificacion" = NOW()
	WHERE
		AI."IdUsuarioAuth" = "p_IdUsuarioAuth"
	RETURNING
		AI."Id" AS "IdAccesoIntento";
$$;

REVOKE EXECUTE ON FUNCTION api."SP_TAccesoIntento_ActualizarFechaFinPausa"(UUID, TIMESTAMPTZ) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION api."SP_TAccesoIntento_ActualizarFechaFinPausa"(UUID, TIMESTAMPTZ) TO service_role;
COMMENT ON FUNCTION api."SP_TAccesoIntento_ActualizarFechaFinPausa"(UUID, TIMESTAMPTZ) IS 'Fija hasta cuando dura la pausa de una cuenta. Solo Edge Function.';

-- =============================================
-- Author: Oscar Alonso Cruzalegui Castillo
-- Fecha Creacion: 2026-12-25
-- Descripcion: Pone el contador en su valor inicial tras entrar bien o recuperar la contrasena. Solo Edge Function.
-- Parametros entrada: p_IdUsuarioAuth: usuario, p_TotalFallo: fallos (0), p_FechaFinPausa: fin de la pausa (ahora: sin pausa)
-- Excepciones: Ninguna
-- Retorna: IdAccesoIntento
-- Version: 1.0.0
-- Ejemplo Validacion: SELECT * FROM api."SP_TAccesoIntento_ActualizarReinicio"('00000000-0000-0000-0000-000000000000', 0, NOW());
-- =============================================

CREATE OR REPLACE FUNCTION api."SP_TAccesoIntento_ActualizarReinicio"
(
	"p_IdUsuarioAuth" UUID
	,"p_TotalFallo" INTEGER
	,"p_FechaFinPausa" TIMESTAMPTZ
)
RETURNS TABLE
(
	"IdAccesoIntento" INTEGER
)
LANGUAGE sql
VOLATILE
SECURITY INVOKER
SET search_path = ''
AS $$
	UPDATE usuario."T_AccesoIntento" AI
	SET
		"TotalFallo" = "p_TotalFallo"
		,"FechaFinPausa" = "p_FechaFinPausa"
		,"UsuarioModificacion" = "p_IdUsuarioAuth"::TEXT
		,"FechaModificacion" = NOW()
	WHERE
		AI."IdUsuarioAuth" = "p_IdUsuarioAuth"
	RETURNING
		AI."Id" AS "IdAccesoIntento";
$$;

REVOKE EXECUTE ON FUNCTION api."SP_TAccesoIntento_ActualizarReinicio"(UUID, INTEGER, TIMESTAMPTZ) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION api."SP_TAccesoIntento_ActualizarReinicio"(UUID, INTEGER, TIMESTAMPTZ) TO service_role;
COMMENT ON FUNCTION api."SP_TAccesoIntento_ActualizarReinicio"(UUID, INTEGER, TIMESTAMPTZ) IS 'Pone el contador en su valor inicial tras entrar bien o recuperar la contrasena. Solo Edge Function.';
