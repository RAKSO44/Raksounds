/*
	Objeto: Funciones de uso."T_Sesion"
	Tipo de Cambio: CREATE FUNCTION
	Autor: Oscar Alonso Cruzalegui Castillo
	Fecha: 2026-12-25
	Descripcion: Escritura y lectura de sesiones de uso.

	Rollback:
	DROP FUNCTION api."SP_TSesion_Insertar"(UUID[], INTEGER[], VARCHAR[], VARCHAR[], TIMESTAMPTZ[], TIMESTAMPTZ[]);
	DROP FUNCTION api."SP_TSesion_ActualizarFechaFin"(BIGINT, TIMESTAMPTZ);
	DROP FUNCTION api."SP_TSesion_ObtenerPorIdentificadorLocal"(UUID[]);
*/

-- =============================================
-- Author: Oscar Alonso Cruzalegui Castillo
-- Fecha Creacion: 2026-12-25
-- Descripcion: Registra filas de T_Sesion del usuario autenticado, un elemento por fila en cada arreglo. Las ya enviadas se omiten.
-- Parametros entrada: p_IdentificadorLocal: uUID creado en el dispositivo sin internet, p_IdPlataforma: plataforma, p_VersionApp: version de la app, p_ZonaHoraria: zona horaria del dispositivo, p_FechaInicio: inicio de la sesion, p_FechaFin: ultimo momento conocido
-- Excepciones: Ninguna
-- Retorna: IdSesion, IdentificadorLocal
-- Version: 1.0.0
-- Ejemplo Validacion: SELECT * FROM api."SP_TSesion_Insertar"('{}', '{}', '{}', '{}', '{}', '{}');
-- =============================================

CREATE OR REPLACE FUNCTION api."SP_TSesion_Insertar"
(
	"p_IdentificadorLocal" UUID[]
	,"p_IdPlataforma" INTEGER[]
	,"p_VersionApp" VARCHAR[]
	,"p_ZonaHoraria" VARCHAR[]
	,"p_FechaInicio" TIMESTAMPTZ[]
	,"p_FechaFin" TIMESTAMPTZ[]
)
RETURNS TABLE
(
	"IdSesion" BIGINT
	,"IdentificadorLocal" UUID
)
LANGUAGE sql
VOLATILE
SECURITY INVOKER
SET search_path = ''
AS $$
	INSERT INTO uso."T_Sesion"
	(
		"IdUsuarioAuth"
		,"IdentificadorLocal"
		,"IdPlataforma"
		,"VersionApp"
		,"ZonaHoraria"
		,"FechaInicio"
		,"FechaFin"
		,"Estado"
		,"UsuarioCreacion"
		,"UsuarioModificacion"
		,"FechaCreacion"
		,"FechaModificacion"
	)
	SELECT
		(SELECT auth.uid())
		,D."IdentificadorLocal"
		,D."IdPlataforma"
		,D."VersionApp"
		,D."ZonaHoraria"
		,D."FechaInicio"
		,D."FechaFin"
		,TRUE
		,(SELECT auth.uid())::TEXT
		,(SELECT auth.uid())::TEXT
		,NOW()
		,NOW()
	FROM
		UNNEST
		(
			"p_IdentificadorLocal"
			,"p_IdPlataforma"
			,"p_VersionApp"
			,"p_ZonaHoraria"
			,"p_FechaInicio"
			,"p_FechaFin"
		) AS D
		(
			"IdentificadorLocal"
			,"IdPlataforma"
			,"VersionApp"
			,"ZonaHoraria"
			,"FechaInicio"
			,"FechaFin"
		)
	ON CONFLICT ("IdUsuarioAuth", "IdentificadorLocal") DO NOTHING
	RETURNING
		"Id" AS "IdSesion"
		,"IdentificadorLocal";
$$;

REVOKE EXECUTE ON FUNCTION api."SP_TSesion_Insertar"(UUID[], INTEGER[], VARCHAR[], VARCHAR[], TIMESTAMPTZ[], TIMESTAMPTZ[]) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION api."SP_TSesion_Insertar"(UUID[], INTEGER[], VARCHAR[], VARCHAR[], TIMESTAMPTZ[], TIMESTAMPTZ[]) TO authenticated;
COMMENT ON FUNCTION api."SP_TSesion_Insertar"(UUID[], INTEGER[], VARCHAR[], VARCHAR[], TIMESTAMPTZ[], TIMESTAMPTZ[]) IS 'Registra filas de T_Sesion del usuario autenticado, un elemento por fila en cada arreglo. Las ya enviadas se omiten.';

-- =============================================
-- Author: Oscar Alonso Cruzalegui Castillo
-- Fecha Creacion: 2026-12-25
-- Descripcion: Avanza el final de una sesion del usuario autenticado que seguia abierta.
-- Parametros entrada: p_IdSesion: sesion a modificar, p_FechaFin: ultimo momento conocido
-- Excepciones: Ninguna
-- Retorna: IdSesion
-- Version: 1.0.0
-- Ejemplo Validacion: SELECT * FROM api."SP_TSesion_ActualizarFechaFin"(1, NOW());
-- =============================================

CREATE OR REPLACE FUNCTION api."SP_TSesion_ActualizarFechaFin"
(
	"p_IdSesion" BIGINT
	,"p_FechaFin" TIMESTAMPTZ
)
RETURNS TABLE
(
	"IdSesion" BIGINT
)
LANGUAGE sql
VOLATILE
SECURITY INVOKER
SET search_path = ''
AS $$
	UPDATE uso."T_Sesion" S
	SET
		"FechaFin" = "p_FechaFin"
		,"UsuarioModificacion" = (SELECT auth.uid())::TEXT
		,"FechaModificacion" = NOW()
	WHERE
		S."Id" = "p_IdSesion"
		AND S."IdUsuarioAuth" = (SELECT auth.uid())
	RETURNING
		S."Id" AS "IdSesion";
$$;

REVOKE EXECUTE ON FUNCTION api."SP_TSesion_ActualizarFechaFin"(BIGINT, TIMESTAMPTZ) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION api."SP_TSesion_ActualizarFechaFin"(BIGINT, TIMESTAMPTZ) TO authenticated;
COMMENT ON FUNCTION api."SP_TSesion_ActualizarFechaFin"(BIGINT, TIMESTAMPTZ) IS 'Avanza el final de una sesion del usuario autenticado que seguia abierta.';

-- =============================================
-- Author: Oscar Alonso Cruzalegui Castillo
-- Fecha Creacion: 2026-12-25
-- Descripcion: Id de las filas de T_Sesion del usuario autenticado, buscadas por los UUID que creo el dispositivo.
-- Parametros entrada: p_IdentificadorLocal: UUID a buscar
-- Excepciones: Ninguna
-- Retorna: IdSesion, IdentificadorLocal
-- Version: 1.0.0
-- Ejemplo Validacion: SELECT * FROM api."SP_TSesion_ObtenerPorIdentificadorLocal"('{}');
-- =============================================

CREATE OR REPLACE FUNCTION api."SP_TSesion_ObtenerPorIdentificadorLocal"
(
	"p_IdentificadorLocal" UUID[]
)
RETURNS TABLE
(
	"IdSesion" BIGINT
	,"IdentificadorLocal" UUID
)
LANGUAGE sql
STABLE
SECURITY INVOKER
SET search_path = ''
AS $$
	SELECT
		S."Id" AS "IdSesion"
		,S."IdentificadorLocal"
	FROM
		uso."T_Sesion" S
	WHERE
		S."IdUsuarioAuth" = (SELECT auth.uid())
		AND S."IdentificadorLocal" = ANY("p_IdentificadorLocal")
		AND S."Estado" = TRUE
	ORDER BY
		S."Id";
$$;

REVOKE EXECUTE ON FUNCTION api."SP_TSesion_ObtenerPorIdentificadorLocal"(UUID[]) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION api."SP_TSesion_ObtenerPorIdentificadorLocal"(UUID[]) TO authenticated;
COMMENT ON FUNCTION api."SP_TSesion_ObtenerPorIdentificadorLocal"(UUID[]) IS 'Id de las filas de T_Sesion del usuario autenticado, buscadas por los UUID que creo el dispositivo.';
