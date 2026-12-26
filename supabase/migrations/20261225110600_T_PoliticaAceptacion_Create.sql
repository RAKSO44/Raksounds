/*
	Objeto: usuario."T_PoliticaAceptacion"
	Tipo de Cambio: CREATE TABLE
	Autor: Oscar Alonso Cruzalegui Castillo
	Fecha: 2026-12-25
	Descripcion: Que version de la politica acepto cada usuario. FechaCreacion es cuando la acepto.

	Rollback:
	DROP TABLE usuario."T_PoliticaAceptacion";
*/
CREATE TABLE IF NOT EXISTS usuario."T_PoliticaAceptacion"
(
	"Id" INTEGER GENERATED ALWAYS AS IDENTITY
	,"IdUsuarioAuth" UUID NOT NULL
	,"IdPoliticaVersion" INTEGER NOT NULL
	,"Estado" BOOLEAN NOT NULL
	,"UsuarioCreacion" VARCHAR(50) NOT NULL
	,"UsuarioModificacion" VARCHAR(50) NOT NULL
	,"FechaCreacion" TIMESTAMPTZ NOT NULL
	,"FechaModificacion" TIMESTAMPTZ NOT NULL
	,CONSTRAINT "PK_T_PoliticaAceptacion" PRIMARY KEY ("Id")
	,CONSTRAINT "FK_T_PoliticaAceptacion_AuthUsers_IdUsuarioAuth" FOREIGN KEY ("IdUsuarioAuth") REFERENCES auth.users (id) ON DELETE CASCADE
	,CONSTRAINT "FK_T_PoliticaAceptacion_PoliticaVersion_IdPoliticaVersion" FOREIGN KEY ("IdPoliticaVersion") REFERENCES usuario."T_PoliticaVersion" ("Id")
	,CONSTRAINT "UQ_T_PoliticaAceptacion_IdUsuarioAuth_IdPoliticaVersion" UNIQUE ("IdUsuarioAuth", "IdPoliticaVersion")
);

CREATE INDEX IF NOT EXISTS "IX_TPoliticaAceptacion_IdPoliticaVersion" ON usuario."T_PoliticaAceptacion" ("IdPoliticaVersion");

ALTER TABLE usuario."T_PoliticaAceptacion" ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "POL_TPoliticaAceptacion_Select" ON usuario."T_PoliticaAceptacion";
CREATE POLICY "POL_TPoliticaAceptacion_Select" ON usuario."T_PoliticaAceptacion"
	FOR SELECT
	TO authenticated
	USING ("IdUsuarioAuth" = (SELECT auth.uid()));

REVOKE ALL ON usuario."T_PoliticaAceptacion" FROM PUBLIC, anon, authenticated;
GRANT SELECT ON usuario."T_PoliticaAceptacion" TO authenticated;
GRANT SELECT, INSERT ON usuario."T_PoliticaAceptacion" TO service_role;

COMMENT ON TABLE usuario."T_PoliticaAceptacion" IS 'Que version de la politica acepto cada usuario. FechaCreacion es cuando la acepto.';
COMMENT ON COLUMN usuario."T_PoliticaAceptacion"."Id" IS 'Identificador de la fila.';
COMMENT ON COLUMN usuario."T_PoliticaAceptacion"."IdUsuarioAuth" IS 'Usuario dueno de la fila (auth.users.id). Columna de RLS.';
COMMENT ON COLUMN usuario."T_PoliticaAceptacion"."IdPoliticaVersion" IS 'Version aceptada (usuario.T_PoliticaVersion).';
COMMENT ON COLUMN usuario."T_PoliticaAceptacion"."Estado" IS 'Borrado logico: TRUE vigente, FALSE dado de baja.';
COMMENT ON COLUMN usuario."T_PoliticaAceptacion"."UsuarioCreacion" IS 'Quien creo la fila: el usuario desde la app, el desarrollador en migraciones.';
COMMENT ON COLUMN usuario."T_PoliticaAceptacion"."UsuarioModificacion" IS 'Quien hizo la ultima modificacion.';
COMMENT ON COLUMN usuario."T_PoliticaAceptacion"."FechaCreacion" IS 'Fecha y hora en que se creo la fila en el servidor (UTC).';
COMMENT ON COLUMN usuario."T_PoliticaAceptacion"."FechaModificacion" IS 'Fecha y hora de la ultima modificacion (UTC).';
