/*
	Objeto: usuario."T_UsuarioInstrumento"
	Tipo de Cambio: CREATE TABLE
	Autor: Oscar Alonso Cruzalegui Castillo
	Fecha: 2026-12-25
	Descripcion: Instrumentos marcados por cada usuario. Al desmarcar uno, su fila queda con Estado FALSE.

	Rollback:
	DROP TABLE usuario."T_UsuarioInstrumento";
*/
CREATE TABLE IF NOT EXISTS usuario."T_UsuarioInstrumento"
(
	"Id" INTEGER GENERATED ALWAYS AS IDENTITY
	,"IdUsuarioAuth" UUID NOT NULL
	,"IdInstrumento" INTEGER NOT NULL
	,"Estado" BOOLEAN NOT NULL
	,"UsuarioCreacion" VARCHAR(50) NOT NULL
	,"UsuarioModificacion" VARCHAR(50) NOT NULL
	,"FechaCreacion" TIMESTAMPTZ NOT NULL
	,"FechaModificacion" TIMESTAMPTZ NOT NULL
	,CONSTRAINT "PK_T_UsuarioInstrumento" PRIMARY KEY ("Id")
	,CONSTRAINT "FK_T_UsuarioInstrumento_AuthUsers_IdUsuarioAuth" FOREIGN KEY ("IdUsuarioAuth") REFERENCES auth.users (id) ON DELETE CASCADE
	,CONSTRAINT "FK_T_UsuarioInstrumento_Instrumento_IdInstrumento" FOREIGN KEY ("IdInstrumento") REFERENCES catalogo."T_Instrumento" ("Id")
	,CONSTRAINT "UQ_T_UsuarioInstrumento_IdUsuarioAuth_IdInstrumento" UNIQUE ("IdUsuarioAuth", "IdInstrumento")
);

CREATE INDEX IF NOT EXISTS "IX_TUsuarioInstrumento_IdInstrumento" ON usuario."T_UsuarioInstrumento" ("IdInstrumento");

ALTER TABLE usuario."T_UsuarioInstrumento" ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "POL_TUsuarioInstrumento_Select" ON usuario."T_UsuarioInstrumento";
CREATE POLICY "POL_TUsuarioInstrumento_Select" ON usuario."T_UsuarioInstrumento"
	FOR SELECT
	TO authenticated
	USING ("IdUsuarioAuth" = (SELECT auth.uid()));

DROP POLICY IF EXISTS "POL_TUsuarioInstrumento_Insert" ON usuario."T_UsuarioInstrumento";
CREATE POLICY "POL_TUsuarioInstrumento_Insert" ON usuario."T_UsuarioInstrumento"
	FOR INSERT
	TO authenticated
	WITH CHECK ("IdUsuarioAuth" = (SELECT auth.uid()));

DROP POLICY IF EXISTS "POL_TUsuarioInstrumento_Update" ON usuario."T_UsuarioInstrumento";
CREATE POLICY "POL_TUsuarioInstrumento_Update" ON usuario."T_UsuarioInstrumento"
	FOR UPDATE
	TO authenticated
	USING ("IdUsuarioAuth" = (SELECT auth.uid()))
	WITH CHECK ("IdUsuarioAuth" = (SELECT auth.uid()));

REVOKE ALL ON usuario."T_UsuarioInstrumento" FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT ON usuario."T_UsuarioInstrumento" TO authenticated;
GRANT UPDATE ("Estado", "UsuarioModificacion", "FechaModificacion") ON usuario."T_UsuarioInstrumento" TO authenticated;

COMMENT ON TABLE usuario."T_UsuarioInstrumento" IS 'Instrumentos marcados por cada usuario. Al desmarcar uno, su fila queda con Estado FALSE.';
COMMENT ON COLUMN usuario."T_UsuarioInstrumento"."Id" IS 'Identificador de la fila.';
COMMENT ON COLUMN usuario."T_UsuarioInstrumento"."IdUsuarioAuth" IS 'Usuario dueno de la fila (auth.users.id). Columna de RLS.';
COMMENT ON COLUMN usuario."T_UsuarioInstrumento"."IdInstrumento" IS 'Instrumento marcado (catalogo.T_Instrumento).';
COMMENT ON COLUMN usuario."T_UsuarioInstrumento"."Estado" IS 'Borrado logico: TRUE vigente, FALSE dado de baja.';
COMMENT ON COLUMN usuario."T_UsuarioInstrumento"."UsuarioCreacion" IS 'Quien creo la fila: el usuario desde la app, el desarrollador en migraciones.';
COMMENT ON COLUMN usuario."T_UsuarioInstrumento"."UsuarioModificacion" IS 'Quien hizo la ultima modificacion.';
COMMENT ON COLUMN usuario."T_UsuarioInstrumento"."FechaCreacion" IS 'Fecha y hora en que se creo la fila en el servidor (UTC).';
COMMENT ON COLUMN usuario."T_UsuarioInstrumento"."FechaModificacion" IS 'Fecha y hora de la ultima modificacion (UTC).';
