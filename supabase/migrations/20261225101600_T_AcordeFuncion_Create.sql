/*
	Objeto: catalogo."T_AcordeFuncion"
	Tipo de Cambio: CREATE TABLE
	Autor: Oscar Alonso Cruzalegui Castillo
	Fecha: 2026-12-25
	Descripcion: Papel de una nota dentro del acorde.

	Rollback:
	DROP TABLE catalogo."T_AcordeFuncion";
*/
CREATE TABLE IF NOT EXISTS catalogo."T_AcordeFuncion"
(
	"Id" INTEGER GENERATED ALWAYS AS IDENTITY
	,"Codigo" VARCHAR(50) NOT NULL
	,"Nombre" VARCHAR(100) NOT NULL
	,"Descripcion" TEXT NOT NULL
	,"Orden" INTEGER NOT NULL
	,"Estado" BOOLEAN NOT NULL
	,"UsuarioCreacion" VARCHAR(50) NOT NULL
	,"UsuarioModificacion" VARCHAR(50) NOT NULL
	,"FechaCreacion" TIMESTAMPTZ NOT NULL
	,"FechaModificacion" TIMESTAMPTZ NOT NULL
	,CONSTRAINT "PK_T_AcordeFuncion" PRIMARY KEY ("Id")
	,CONSTRAINT "UQ_T_AcordeFuncion_Codigo" UNIQUE ("Codigo")
);

ALTER TABLE catalogo."T_AcordeFuncion" ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "POL_TAcordeFuncion_Select" ON catalogo."T_AcordeFuncion";
CREATE POLICY "POL_TAcordeFuncion_Select" ON catalogo."T_AcordeFuncion"
	FOR SELECT
	TO authenticated
	USING ("Estado" = TRUE);

REVOKE ALL ON catalogo."T_AcordeFuncion" FROM PUBLIC, anon, authenticated;
GRANT SELECT ON catalogo."T_AcordeFuncion" TO authenticated;

COMMENT ON TABLE catalogo."T_AcordeFuncion" IS 'Papel de una nota dentro del acorde.';
COMMENT ON COLUMN catalogo."T_AcordeFuncion"."Id" IS 'Identificador de la fila.';
COMMENT ON COLUMN catalogo."T_AcordeFuncion"."Codigo" IS 'Codigo fijo que une la app con esta fila. Publicado, no se cambia.';
COMMENT ON COLUMN catalogo."T_AcordeFuncion"."Nombre" IS 'Nombre visible.';
COMMENT ON COLUMN catalogo."T_AcordeFuncion"."Descripcion" IS 'Que representa; No Aplica si el nombre basta.';
COMMENT ON COLUMN catalogo."T_AcordeFuncion"."Orden" IS 'Posicion en que se muestra.';
COMMENT ON COLUMN catalogo."T_AcordeFuncion"."Estado" IS 'Borrado logico: TRUE vigente, FALSE dado de baja.';
COMMENT ON COLUMN catalogo."T_AcordeFuncion"."UsuarioCreacion" IS 'Quien creo la fila: auth.uid() desde la app, usuario del desarrollador en migraciones.';
COMMENT ON COLUMN catalogo."T_AcordeFuncion"."UsuarioModificacion" IS 'Quien hizo la ultima modificacion.';
COMMENT ON COLUMN catalogo."T_AcordeFuncion"."FechaCreacion" IS 'Fecha y hora en que se creo la fila en el servidor (UTC).';
COMMENT ON COLUMN catalogo."T_AcordeFuncion"."FechaModificacion" IS 'Fecha y hora de la ultima modificacion (UTC).';

INSERT INTO catalogo."T_AcordeFuncion"
(
	"Codigo"
	,"Nombre"
	,"Descripcion"
	,"Orden"
	,"Estado"
	,"UsuarioCreacion"
	,"UsuarioModificacion"
	,"FechaCreacion"
	,"FechaModificacion"
)
VALUES
	('Fundamental', 'Fundamental', 'No Aplica', 1, TRUE, 'ocruzalegui', 'ocruzalegui', NOW(), NOW())
	,('Tercera', '3ª', 'No Aplica', 2, TRUE, 'ocruzalegui', 'ocruzalegui', NOW(), NOW())
	,('Quinta', '5ª', 'No Aplica', 3, TRUE, 'ocruzalegui', 'ocruzalegui', NOW(), NOW())
	,('Septima', '7ª', 'No Aplica', 4, TRUE, 'ocruzalegui', 'ocruzalegui', NOW(), NOW())
ON CONFLICT ("Codigo") DO NOTHING;
