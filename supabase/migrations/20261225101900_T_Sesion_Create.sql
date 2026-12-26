/*
	Objeto: uso."T_Sesion"
	Tipo de Cambio: CREATE TABLE
	Autor: Oscar Alonso Cruzalegui Castillo
	Fecha: 2026-12-25
	Descripcion: Cada tramo seguido con la app en pantalla. Sumados por dia dan el tiempo de uso.

	Rollback:
	DROP TABLE uso."T_Sesion";
*/
CREATE TABLE IF NOT EXISTS uso."T_Sesion"
(
	"Id" BIGINT GENERATED ALWAYS AS IDENTITY
	,"IdUsuarioAuth" UUID NOT NULL
	,"IdentificadorLocal" UUID NOT NULL
	,"IdPlataforma" INTEGER NOT NULL
	,"VersionApp" VARCHAR(20) NOT NULL
	,"ZonaHoraria" VARCHAR(50) NOT NULL
	,"FechaInicio" TIMESTAMPTZ NOT NULL
	,"FechaFin" TIMESTAMPTZ NOT NULL
	,"Estado" BOOLEAN NOT NULL
	,"UsuarioCreacion" VARCHAR(50) NOT NULL
	,"UsuarioModificacion" VARCHAR(50) NOT NULL
	,"FechaCreacion" TIMESTAMPTZ NOT NULL
	,"FechaModificacion" TIMESTAMPTZ NOT NULL
	,CONSTRAINT "PK_T_Sesion" PRIMARY KEY ("Id")
	,CONSTRAINT "FK_T_Sesion_AuthUsers_IdUsuarioAuth" FOREIGN KEY ("IdUsuarioAuth") REFERENCES auth.users (id) ON DELETE CASCADE
	,CONSTRAINT "FK_T_Sesion_Plataforma_IdPlataforma" FOREIGN KEY ("IdPlataforma") REFERENCES catalogo."T_Plataforma" ("Id")
	,CONSTRAINT "UQ_T_Sesion_IdUsuarioAuth_IdentificadorLocal" UNIQUE ("IdUsuarioAuth", "IdentificadorLocal")
);

ALTER TABLE uso."T_Sesion" ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "POL_TSesion_Select" ON uso."T_Sesion";
CREATE POLICY "POL_TSesion_Select" ON uso."T_Sesion"
	FOR SELECT
	TO authenticated
	USING ("IdUsuarioAuth" = (SELECT auth.uid()));

DROP POLICY IF EXISTS "POL_TSesion_Insert" ON uso."T_Sesion";
CREATE POLICY "POL_TSesion_Insert" ON uso."T_Sesion"
	FOR INSERT
	TO authenticated
	WITH CHECK ("IdUsuarioAuth" = (SELECT auth.uid()));

DROP POLICY IF EXISTS "POL_TSesion_Update" ON uso."T_Sesion";
CREATE POLICY "POL_TSesion_Update" ON uso."T_Sesion"
	FOR UPDATE
	TO authenticated
	USING ("IdUsuarioAuth" = (SELECT auth.uid()))
	WITH CHECK ("IdUsuarioAuth" = (SELECT auth.uid()));

REVOKE ALL ON uso."T_Sesion" FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT, UPDATE ON uso."T_Sesion" TO authenticated;

COMMENT ON TABLE uso."T_Sesion" IS 'Cada tramo seguido con la app en pantalla. Sumados por dia dan el tiempo de uso.';
COMMENT ON COLUMN uso."T_Sesion"."Id" IS 'Identificador de la fila.';
COMMENT ON COLUMN uso."T_Sesion"."IdUsuarioAuth" IS 'Usuario dueno de la fila (auth.users.id). Columna de RLS.';
COMMENT ON COLUMN uso."T_Sesion"."IdentificadorLocal" IS 'UUID creado en el dispositivo sin internet: reenviar la fila no la duplica.';
COMMENT ON COLUMN uso."T_Sesion"."IdPlataforma" IS 'Donde corria la app (catalogo.T_Plataforma).';
COMMENT ON COLUMN uso."T_Sesion"."VersionApp" IS 'Version de la app, p. ej. 1.0.0.';
COMMENT ON COLUMN uso."T_Sesion"."ZonaHoraria" IS 'Zona horaria del dispositivo, p. ej. America/Lima: convierte las fechas UTC al dia y la hora del usuario.';
COMMENT ON COLUMN uso."T_Sesion"."FechaInicio" IS 'Cuando la app paso a primer plano (UTC).';
COMMENT ON COLUMN uso."T_Sesion"."FechaFin" IS 'Ultimo momento en que se supo que seguia en primer plano (UTC). Avanza mientras la sesion sigue abierta.';
COMMENT ON COLUMN uso."T_Sesion"."Estado" IS 'Borrado logico: TRUE vigente, FALSE dado de baja.';
COMMENT ON COLUMN uso."T_Sesion"."UsuarioCreacion" IS 'Quien creo la fila: auth.uid() desde la app, usuario del desarrollador en migraciones.';
COMMENT ON COLUMN uso."T_Sesion"."UsuarioModificacion" IS 'Quien hizo la ultima modificacion.';
COMMENT ON COLUMN uso."T_Sesion"."FechaCreacion" IS 'Fecha y hora en que se creo la fila en el servidor (UTC).';
COMMENT ON COLUMN uso."T_Sesion"."FechaModificacion" IS 'Fecha y hora de la ultima modificacion (UTC).';
