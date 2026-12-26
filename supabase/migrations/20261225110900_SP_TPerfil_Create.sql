/*
	Objeto: Funciones de usuario."T_Perfil"
	Tipo de Cambio: CREATE FUNCTION
	Autor: Oscar Alonso Cruzalegui Castillo
	Fecha: 2026-12-25
	Descripcion: Escritura y lectura del perfil. Las de service_role solo las llama la Edge Function.

	Rollback:
	DROP FUNCTION api."SP_TPerfil_Insertar"(UUID, VARCHAR, VARCHAR, VARCHAR);
	DROP FUNCTION api."SP_TPerfil_ObtenerPorNombreUsuario"(VARCHAR);
	DROP FUNCTION api."SP_TPerfil_ActualizarNombreUsuario"(UUID, VARCHAR);
	DROP FUNCTION api."SP_TPerfil_Obtener"();
	DROP FUNCTION api."SP_TPerfil_ActualizarNombreApellidos"(VARCHAR, VARCHAR);
*/

-- =============================================
-- Author: Oscar Alonso Cruzalegui Castillo
-- Fecha Creacion: 2026-12-25
-- Descripcion: Crea el perfil de una cuenta recien registrada. Solo Edge Function. Si el nombre de usuario ya existe, falla por la restriccion UNIQUE.
-- Parametros entrada: p_IdUsuarioAuth: usuario dueno, p_NombreUsuario: nombre de usuario ya validado y en minusculas, p_Nombre: nombre o vacio, p_Apellidos: apellidos o vacio
-- Excepciones: Ninguna
-- Retorna: IdPerfil
-- Version: 1.0.0
-- Ejemplo Validacion: SELECT * FROM api."SP_TPerfil_Insertar"('00000000-0000-0000-0000-000000000000', 'prueba', '', '');
-- =============================================

CREATE OR REPLACE FUNCTION api."SP_TPerfil_Insertar"
(
	"p_IdUsuarioAuth" UUID
	,"p_NombreUsuario" VARCHAR
	,"p_Nombre" VARCHAR
	,"p_Apellidos" VARCHAR
)
RETURNS TABLE
(
	"IdPerfil" INTEGER
)
LANGUAGE sql
VOLATILE
SECURITY INVOKER
SET search_path = ''
AS $$
	INSERT INTO usuario."T_Perfil"
	(
		"IdUsuarioAuth"
		,"NombreUsuario"
		,"Nombre"
		,"Apellidos"
		,"Estado"
		,"UsuarioCreacion"
		,"UsuarioModificacion"
		,"FechaCreacion"
		,"FechaModificacion"
	)
	VALUES
	(
		"p_IdUsuarioAuth"
		,"p_NombreUsuario"
		,"p_Nombre"
		,"p_Apellidos"
		,TRUE
		,"p_IdUsuarioAuth"::TEXT
		,"p_IdUsuarioAuth"::TEXT
		,NOW()
		,NOW()
	)
	RETURNING
		"Id" AS "IdPerfil";
$$;

REVOKE EXECUTE ON FUNCTION api."SP_TPerfil_Insertar"(UUID, VARCHAR, VARCHAR, VARCHAR) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION api."SP_TPerfil_Insertar"(UUID, VARCHAR, VARCHAR, VARCHAR) TO service_role;
COMMENT ON FUNCTION api."SP_TPerfil_Insertar"(UUID, VARCHAR, VARCHAR, VARCHAR) IS 'Crea el perfil de una cuenta recien registrada. Solo Edge Function. Si el nombre de usuario ya existe, falla por la restriccion UNIQUE.';

-- =============================================
-- Author: Oscar Alonso Cruzalegui Castillo
-- Fecha Creacion: 2026-12-25
-- Descripcion: Cuenta a la que pertenece un nombre de usuario, para iniciar sesion y comprobar si esta libre. Solo Edge Function.
-- Parametros entrada: p_NombreUsuario: nombre de usuario en minusculas
-- Excepciones: Ninguna
-- Retorna: IdPerfil, IdUsuarioAuth
-- Version: 1.0.0
-- Ejemplo Validacion: SELECT * FROM api."SP_TPerfil_ObtenerPorNombreUsuario"('prueba');
-- =============================================

CREATE OR REPLACE FUNCTION api."SP_TPerfil_ObtenerPorNombreUsuario"
(
	"p_NombreUsuario" VARCHAR
)
RETURNS TABLE
(
	"IdPerfil" INTEGER
	,"IdUsuarioAuth" UUID
)
LANGUAGE sql
STABLE
SECURITY INVOKER
SET search_path = ''
AS $$
	SELECT
		P."Id" AS "IdPerfil"
		,P."IdUsuarioAuth"
	FROM
		usuario."T_Perfil" P
	WHERE
		P."NombreUsuario" = "p_NombreUsuario"
		AND P."Estado" = TRUE
	ORDER BY
		P."Id";
$$;

REVOKE EXECUTE ON FUNCTION api."SP_TPerfil_ObtenerPorNombreUsuario"(VARCHAR) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION api."SP_TPerfil_ObtenerPorNombreUsuario"(VARCHAR) TO service_role;
COMMENT ON FUNCTION api."SP_TPerfil_ObtenerPorNombreUsuario"(VARCHAR) IS 'Cuenta a la que pertenece un nombre de usuario, para iniciar sesion y comprobar si esta libre. Solo Edge Function.';

-- =============================================
-- Author: Oscar Alonso Cruzalegui Castillo
-- Fecha Creacion: 2026-12-25
-- Descripcion: Cambia el nombre de usuario de una cuenta. Solo Edge Function, que valida el formato. Si ya existe, falla por la restriccion UNIQUE.
-- Parametros entrada: p_IdUsuarioAuth: usuario dueno, p_NombreUsuario: nombre de usuario ya validado y en minusculas
-- Excepciones: Ninguna
-- Retorna: IdPerfil
-- Version: 1.0.0
-- Ejemplo Validacion: SELECT * FROM api."SP_TPerfil_ActualizarNombreUsuario"('00000000-0000-0000-0000-000000000000', 'prueba');
-- =============================================

CREATE OR REPLACE FUNCTION api."SP_TPerfil_ActualizarNombreUsuario"
(
	"p_IdUsuarioAuth" UUID
	,"p_NombreUsuario" VARCHAR
)
RETURNS TABLE
(
	"IdPerfil" INTEGER
)
LANGUAGE sql
VOLATILE
SECURITY INVOKER
SET search_path = ''
AS $$
	UPDATE usuario."T_Perfil" P
	SET
		"NombreUsuario" = "p_NombreUsuario"
		,"UsuarioModificacion" = "p_IdUsuarioAuth"::TEXT
		,"FechaModificacion" = NOW()
	WHERE
		P."IdUsuarioAuth" = "p_IdUsuarioAuth"
	RETURNING
		P."Id" AS "IdPerfil";
$$;

REVOKE EXECUTE ON FUNCTION api."SP_TPerfil_ActualizarNombreUsuario"(UUID, VARCHAR) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION api."SP_TPerfil_ActualizarNombreUsuario"(UUID, VARCHAR) TO service_role;
COMMENT ON FUNCTION api."SP_TPerfil_ActualizarNombreUsuario"(UUID, VARCHAR) IS 'Cambia el nombre de usuario de una cuenta. Solo Edge Function, que valida el formato. Si ya existe, falla por la restriccion UNIQUE.';

-- =============================================
-- Author: Oscar Alonso Cruzalegui Castillo
-- Fecha Creacion: 2026-12-25
-- Descripcion: Perfil del usuario autenticado.
-- Parametros entrada: Ninguna
-- Excepciones: Ninguna
-- Retorna: IdPerfil, NombreUsuario, Nombre, Apellidos
-- Version: 1.0.0
-- Ejemplo Validacion: SELECT * FROM api."SP_TPerfil_Obtener"();
-- =============================================

CREATE OR REPLACE FUNCTION api."SP_TPerfil_Obtener"
()
RETURNS TABLE
(
	"IdPerfil" INTEGER
	,"NombreUsuario" VARCHAR
	,"Nombre" VARCHAR
	,"Apellidos" VARCHAR
)
LANGUAGE sql
STABLE
SECURITY INVOKER
SET search_path = ''
AS $$
	SELECT
		P."Id" AS "IdPerfil"
		,P."NombreUsuario"
		,P."Nombre"
		,P."Apellidos"
	FROM
		usuario."T_Perfil" P
	WHERE
		P."IdUsuarioAuth" = (SELECT auth.uid())
		AND P."Estado" = TRUE
	ORDER BY
		P."Id";
$$;

REVOKE EXECUTE ON FUNCTION api."SP_TPerfil_Obtener"() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION api."SP_TPerfil_Obtener"() TO authenticated;
COMMENT ON FUNCTION api."SP_TPerfil_Obtener"() IS 'Perfil del usuario autenticado.';

-- =============================================
-- Author: Oscar Alonso Cruzalegui Castillo
-- Fecha Creacion: 2026-12-25
-- Descripcion: Cambia el nombre y los apellidos del usuario autenticado.
-- Parametros entrada: p_Nombre: nombre o vacio, p_Apellidos: apellidos o vacio
-- Excepciones: Ninguna
-- Retorna: IdPerfil
-- Version: 1.0.0
-- Ejemplo Validacion: SELECT * FROM api."SP_TPerfil_ActualizarNombreApellidos"('Nombre', 'Apellidos');
-- =============================================

CREATE OR REPLACE FUNCTION api."SP_TPerfil_ActualizarNombreApellidos"
(
	"p_Nombre" VARCHAR
	,"p_Apellidos" VARCHAR
)
RETURNS TABLE
(
	"IdPerfil" INTEGER
)
LANGUAGE sql
VOLATILE
SECURITY INVOKER
SET search_path = ''
AS $$
	UPDATE usuario."T_Perfil" P
	SET
		"Nombre" = "p_Nombre"
		,"Apellidos" = "p_Apellidos"
		,"UsuarioModificacion" = (SELECT auth.uid())::TEXT
		,"FechaModificacion" = NOW()
	WHERE
		P."IdUsuarioAuth" = (SELECT auth.uid())
	RETURNING
		P."Id" AS "IdPerfil";
$$;

REVOKE EXECUTE ON FUNCTION api."SP_TPerfil_ActualizarNombreApellidos"(VARCHAR, VARCHAR) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION api."SP_TPerfil_ActualizarNombreApellidos"(VARCHAR, VARCHAR) TO authenticated;
COMMENT ON FUNCTION api."SP_TPerfil_ActualizarNombreApellidos"(VARCHAR, VARCHAR) IS 'Cambia el nombre y los apellidos del usuario autenticado.';
