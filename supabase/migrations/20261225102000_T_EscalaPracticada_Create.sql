/*
	Objeto: uso."T_EscalaPracticada"
	Tipo de Cambio: CREATE TABLE
	Autor: Oscar Alonso Cruzalegui Castillo
	Fecha: 2026-12-25
	Descripcion: Cada vez que se toco una escala o arpegio en la Libreria.

	Rollback:
	DROP TABLE uso."T_EscalaPracticada";
*/
CREATE TABLE IF NOT EXISTS uso."T_EscalaPracticada"
(
	"Id" BIGINT GENERATED ALWAYS AS IDENTITY
	,"IdUsuarioAuth" UUID NOT NULL
	,"IdentificadorLocal" UUID NOT NULL
	,"IdSesion" BIGINT NOT NULL
	,"IdEscalaTipo" INTEGER NOT NULL
	,"IdNota" INTEGER NOT NULL
	,"TotalNotaTocada" INTEGER NOT NULL
	,"DuracionMs" INTEGER NOT NULL
	,"FechaInicio" TIMESTAMPTZ NOT NULL
	,"Estado" BOOLEAN NOT NULL
	,"UsuarioCreacion" VARCHAR(50) NOT NULL
	,"UsuarioModificacion" VARCHAR(50) NOT NULL
	,"FechaCreacion" TIMESTAMPTZ NOT NULL
	,"FechaModificacion" TIMESTAMPTZ NOT NULL
	,CONSTRAINT "PK_T_EscalaPracticada" PRIMARY KEY ("Id")
	,CONSTRAINT "FK_T_EscalaPracticada_AuthUsers_IdUsuarioAuth" FOREIGN KEY ("IdUsuarioAuth") REFERENCES auth.users (id) ON DELETE CASCADE
	,CONSTRAINT "FK_T_EscalaPracticada_Sesion_IdSesion" FOREIGN KEY ("IdSesion") REFERENCES uso."T_Sesion" ("Id") ON DELETE CASCADE
	,CONSTRAINT "FK_T_EscalaPracticada_EscalaTipo_IdEscalaTipo" FOREIGN KEY ("IdEscalaTipo") REFERENCES catalogo."T_EscalaTipo" ("Id")
	,CONSTRAINT "FK_T_EscalaPracticada_Nota_IdNota" FOREIGN KEY ("IdNota") REFERENCES catalogo."T_Nota" ("Id")
	,CONSTRAINT "UQ_T_EscalaPracticada_IdUsuarioAuth_IdentificadorLocal" UNIQUE ("IdUsuarioAuth", "IdentificadorLocal")
);

CREATE INDEX IF NOT EXISTS "IX_TEscalaPracticada_IdSesion" ON uso."T_EscalaPracticada" ("IdSesion");
CREATE INDEX IF NOT EXISTS "IX_TEscalaPracticada_IdEscalaTipo" ON uso."T_EscalaPracticada" ("IdEscalaTipo");
CREATE INDEX IF NOT EXISTS "IX_TEscalaPracticada_IdNota" ON uso."T_EscalaPracticada" ("IdNota");

ALTER TABLE uso."T_EscalaPracticada" ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "POL_TEscalaPracticada_Select" ON uso."T_EscalaPracticada";
CREATE POLICY "POL_TEscalaPracticada_Select" ON uso."T_EscalaPracticada"
	FOR SELECT
	TO authenticated
	USING ("IdUsuarioAuth" = (SELECT auth.uid()));

DROP POLICY IF EXISTS "POL_TEscalaPracticada_Insert" ON uso."T_EscalaPracticada";
CREATE POLICY "POL_TEscalaPracticada_Insert" ON uso."T_EscalaPracticada"
	FOR INSERT
	TO authenticated
	WITH CHECK (
		"IdUsuarioAuth" = (SELECT auth.uid())
		AND EXISTS
		(
			SELECT
				1
			FROM
				uso."T_Sesion" S
			WHERE
				S."Id" = "T_EscalaPracticada"."IdSesion"
				AND S."IdUsuarioAuth" = (SELECT auth.uid())
		)
	);

REVOKE ALL ON uso."T_EscalaPracticada" FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT ON uso."T_EscalaPracticada" TO authenticated;

COMMENT ON TABLE uso."T_EscalaPracticada" IS 'Cada vez que se toco una escala o arpegio en la Libreria.';
COMMENT ON COLUMN uso."T_EscalaPracticada"."Id" IS 'Identificador de la fila.';
COMMENT ON COLUMN uso."T_EscalaPracticada"."IdUsuarioAuth" IS 'Usuario dueno de la fila (auth.users.id). Columna de RLS.';
COMMENT ON COLUMN uso."T_EscalaPracticada"."IdentificadorLocal" IS 'UUID creado en el dispositivo sin internet: reenviar la fila no la duplica.';
COMMENT ON COLUMN uso."T_EscalaPracticada"."IdSesion" IS 'Sesion de uso en la que empezo (uso.T_Sesion): da la plataforma, la version y la zona horaria.';
COMMENT ON COLUMN uso."T_EscalaPracticada"."IdEscalaTipo" IS 'Escala o arpegio (catalogo.T_EscalaTipo).';
COMMENT ON COLUMN uso."T_EscalaPracticada"."IdNota" IS 'Nota base (catalogo.T_Nota).';
COMMENT ON COLUMN uso."T_EscalaPracticada"."TotalNotaTocada" IS 'Cuantas notas sonaron.';
COMMENT ON COLUMN uso."T_EscalaPracticada"."DuracionMs" IS 'Tiempo activo con esa escala, en milisegundos.';
COMMENT ON COLUMN uso."T_EscalaPracticada"."FechaInicio" IS 'Cuando sono la primera nota (UTC).';
COMMENT ON COLUMN uso."T_EscalaPracticada"."Estado" IS 'Borrado logico: TRUE vigente, FALSE dado de baja.';
COMMENT ON COLUMN uso."T_EscalaPracticada"."UsuarioCreacion" IS 'Quien creo la fila: auth.uid() desde la app, usuario del desarrollador en migraciones.';
COMMENT ON COLUMN uso."T_EscalaPracticada"."UsuarioModificacion" IS 'Quien hizo la ultima modificacion.';
COMMENT ON COLUMN uso."T_EscalaPracticada"."FechaCreacion" IS 'Fecha y hora en que se creo la fila en el servidor (UTC).';
COMMENT ON COLUMN uso."T_EscalaPracticada"."FechaModificacion" IS 'Fecha y hora de la ultima modificacion (UTC).';
