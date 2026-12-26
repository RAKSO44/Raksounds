/*
	Objeto: usuario."T_Perfil"
	Tipo de Cambio: CREATE TABLE
	Autor: Oscar Alonso Cruzalegui Castillo
	Fecha: 2026-12-25
	Descripcion: Datos visibles de cada cuenta. Una fila por usuario, creada por la Edge Function al registrarse.

	Rollback:
	DROP TABLE usuario."T_Perfil";
*/
CREATE TABLE IF NOT EXISTS usuario."T_Perfil"
(
	"Id" INTEGER GENERATED ALWAYS AS IDENTITY
	,"IdUsuarioAuth" UUID NOT NULL
	,"NombreUsuario" VARCHAR(20) NOT NULL
	,"Nombre" VARCHAR(100) NOT NULL
	,"Apellidos" VARCHAR(100) NOT NULL
	,"Estado" BOOLEAN NOT NULL
	,"UsuarioCreacion" VARCHAR(50) NOT NULL
	,"UsuarioModificacion" VARCHAR(50) NOT NULL
	,"FechaCreacion" TIMESTAMPTZ NOT NULL
	,"FechaModificacion" TIMESTAMPTZ NOT NULL
	,CONSTRAINT "PK_T_Perfil" PRIMARY KEY ("Id")
	,CONSTRAINT "FK_T_Perfil_AuthUsers_IdUsuarioAuth" FOREIGN KEY ("IdUsuarioAuth") REFERENCES auth.users (id) ON DELETE CASCADE
	,CONSTRAINT "UQ_T_Perfil_IdUsuarioAuth" UNIQUE ("IdUsuarioAuth")
	,CONSTRAINT "UQ_T_Perfil_NombreUsuario" UNIQUE ("NombreUsuario")
);

ALTER TABLE usuario."T_Perfil" ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "POL_TPerfil_Select" ON usuario."T_Perfil";
CREATE POLICY "POL_TPerfil_Select" ON usuario."T_Perfil"
	FOR SELECT
	TO authenticated
	USING ("IdUsuarioAuth" = (SELECT auth.uid()));

DROP POLICY IF EXISTS "POL_TPerfil_Update" ON usuario."T_Perfil";
CREATE POLICY "POL_TPerfil_Update" ON usuario."T_Perfil"
	FOR UPDATE
	TO authenticated
	USING ("IdUsuarioAuth" = (SELECT auth.uid()))
	WITH CHECK ("IdUsuarioAuth" = (SELECT auth.uid()));

REVOKE ALL ON usuario."T_Perfil" FROM PUBLIC, anon, authenticated;
GRANT SELECT ON usuario."T_Perfil" TO authenticated;
GRANT UPDATE ("Nombre", "Apellidos", "UsuarioModificacion", "FechaModificacion") ON usuario."T_Perfil" TO authenticated;
GRANT SELECT, INSERT, UPDATE ON usuario."T_Perfil" TO service_role;

COMMENT ON TABLE usuario."T_Perfil" IS 'Datos visibles de cada cuenta. Una fila por usuario, creada por la Edge Function al registrarse.';
COMMENT ON COLUMN usuario."T_Perfil"."Id" IS 'Identificador de la fila.';
COMMENT ON COLUMN usuario."T_Perfil"."IdUsuarioAuth" IS 'Usuario dueno de la fila (auth.users.id). Columna de RLS.';
COMMENT ON COLUMN usuario."T_Perfil"."NombreUsuario" IS 'Nombre de usuario unico, siempre en minusculas. Sirve para iniciar sesion. Solo lo escribe la Edge Function, que valida su formato.';
COMMENT ON COLUMN usuario."T_Perfil"."Nombre" IS 'Nombre de la persona; vacio si no lo indico.';
COMMENT ON COLUMN usuario."T_Perfil"."Apellidos" IS 'Apellidos de la persona; vacio si no los indico.';
COMMENT ON COLUMN usuario."T_Perfil"."Estado" IS 'Borrado logico: TRUE vigente, FALSE dado de baja.';
COMMENT ON COLUMN usuario."T_Perfil"."UsuarioCreacion" IS 'Quien creo la fila: el usuario desde la app, el desarrollador en migraciones.';
COMMENT ON COLUMN usuario."T_Perfil"."UsuarioModificacion" IS 'Quien hizo la ultima modificacion.';
COMMENT ON COLUMN usuario."T_Perfil"."FechaCreacion" IS 'Fecha y hora en que se creo la fila en el servidor (UTC).';
COMMENT ON COLUMN usuario."T_Perfil"."FechaModificacion" IS 'Fecha y hora de la ultima modificacion (UTC).';
