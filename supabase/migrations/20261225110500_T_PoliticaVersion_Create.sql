/*
	Objeto: usuario."T_PoliticaVersion"
	Tipo de Cambio: CREATE TABLE
	Autor: Oscar Alonso Cruzalegui Castillo
	Fecha: 2026-12-25
	Descripcion: Versiones publicadas de la politica de privacidad. La vigente es la de mayor Id. El texto esta en la web.

	Rollback:
	DROP TABLE usuario."T_PoliticaVersion";
*/
CREATE TABLE IF NOT EXISTS usuario."T_PoliticaVersion"
(
	"Id" INTEGER GENERATED ALWAYS AS IDENTITY
	,"Version" VARCHAR(20) NOT NULL
	,"Enlace" VARCHAR(255) NOT NULL
	,"Estado" BOOLEAN NOT NULL
	,"UsuarioCreacion" VARCHAR(50) NOT NULL
	,"UsuarioModificacion" VARCHAR(50) NOT NULL
	,"FechaCreacion" TIMESTAMPTZ NOT NULL
	,"FechaModificacion" TIMESTAMPTZ NOT NULL
	,CONSTRAINT "PK_T_PoliticaVersion" PRIMARY KEY ("Id")
	,CONSTRAINT "UQ_T_PoliticaVersion_Version" UNIQUE ("Version")
);

ALTER TABLE usuario."T_PoliticaVersion" ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "POL_TPoliticaVersion_Select" ON usuario."T_PoliticaVersion";
CREATE POLICY "POL_TPoliticaVersion_Select" ON usuario."T_PoliticaVersion"
	FOR SELECT
	TO authenticated
	USING ("Estado" = TRUE);

REVOKE ALL ON usuario."T_PoliticaVersion" FROM PUBLIC, anon, authenticated;
GRANT SELECT ON usuario."T_PoliticaVersion" TO authenticated, service_role;

COMMENT ON TABLE usuario."T_PoliticaVersion" IS 'Versiones publicadas de la politica de privacidad. La vigente es la de mayor Id. El texto esta en la web.';
COMMENT ON COLUMN usuario."T_PoliticaVersion"."Id" IS 'Identificador de la fila.';
COMMENT ON COLUMN usuario."T_PoliticaVersion"."Version" IS 'Version de la politica, p. ej. 1.0.';
COMMENT ON COLUMN usuario."T_PoliticaVersion"."Enlace" IS 'Direccion web donde se lee el texto.';
COMMENT ON COLUMN usuario."T_PoliticaVersion"."Estado" IS 'Borrado logico: TRUE vigente, FALSE dado de baja.';
COMMENT ON COLUMN usuario."T_PoliticaVersion"."UsuarioCreacion" IS 'Quien creo la fila: el usuario desde la app, el desarrollador en migraciones.';
COMMENT ON COLUMN usuario."T_PoliticaVersion"."UsuarioModificacion" IS 'Quien hizo la ultima modificacion.';
COMMENT ON COLUMN usuario."T_PoliticaVersion"."FechaCreacion" IS 'Fecha y hora en que se creo la fila en el servidor (UTC).';
COMMENT ON COLUMN usuario."T_PoliticaVersion"."FechaModificacion" IS 'Fecha y hora de la ultima modificacion (UTC).';

INSERT INTO usuario."T_PoliticaVersion"
(
	"Version"
	,"Enlace"
	,"Estado"
	,"UsuarioCreacion"
	,"UsuarioModificacion"
	,"FechaCreacion"
	,"FechaModificacion"
)
VALUES
	('1.0', 'https://rakso44.github.io/Raksounds/privacidad', TRUE, 'ocruzalegui', 'ocruzalegui', NOW(), NOW())
ON CONFLICT ("Version") DO NOTHING;
