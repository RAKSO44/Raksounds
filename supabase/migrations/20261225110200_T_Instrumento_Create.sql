/*
	Objeto: catalogo."T_Instrumento"
	Tipo de Cambio: CREATE TABLE
	Autor: Oscar Alonso Cruzalegui Castillo
	Fecha: 2026-12-25
	Descripcion: Instrumentos que un usuario puede marcar en su perfil. La voz cuenta como uno.

	Rollback:
	DROP TABLE catalogo."T_Instrumento";
*/
CREATE TABLE IF NOT EXISTS catalogo."T_Instrumento"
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
	,CONSTRAINT "PK_T_Instrumento" PRIMARY KEY ("Id")
	,CONSTRAINT "UQ_T_Instrumento_Codigo" UNIQUE ("Codigo")
);

ALTER TABLE catalogo."T_Instrumento" ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "POL_TInstrumento_Select" ON catalogo."T_Instrumento";
CREATE POLICY "POL_TInstrumento_Select" ON catalogo."T_Instrumento"
	FOR SELECT
	TO authenticated
	USING ("Estado" = TRUE);

REVOKE ALL ON catalogo."T_Instrumento" FROM PUBLIC, anon, authenticated;
GRANT SELECT ON catalogo."T_Instrumento" TO authenticated;

COMMENT ON TABLE catalogo."T_Instrumento" IS 'Instrumentos que un usuario puede marcar en su perfil. La voz cuenta como uno.';
COMMENT ON COLUMN catalogo."T_Instrumento"."Id" IS 'Identificador de la fila.';
COMMENT ON COLUMN catalogo."T_Instrumento"."Codigo" IS 'Codigo fijo que une la app con esta fila. Publicado, no se cambia.';
COMMENT ON COLUMN catalogo."T_Instrumento"."Nombre" IS 'Nombre visible.';
COMMENT ON COLUMN catalogo."T_Instrumento"."Descripcion" IS 'Que representa; No Aplica si el nombre basta.';
COMMENT ON COLUMN catalogo."T_Instrumento"."Orden" IS 'Posicion en que se muestra.';
COMMENT ON COLUMN catalogo."T_Instrumento"."Estado" IS 'Borrado logico: TRUE vigente, FALSE dado de baja.';
COMMENT ON COLUMN catalogo."T_Instrumento"."UsuarioCreacion" IS 'Quien creo la fila: el usuario desde la app, el desarrollador en migraciones.';
COMMENT ON COLUMN catalogo."T_Instrumento"."UsuarioModificacion" IS 'Quien hizo la ultima modificacion.';
COMMENT ON COLUMN catalogo."T_Instrumento"."FechaCreacion" IS 'Fecha y hora en que se creo la fila en el servidor (UTC).';
COMMENT ON COLUMN catalogo."T_Instrumento"."FechaModificacion" IS 'Fecha y hora de la ultima modificacion (UTC).';

INSERT INTO catalogo."T_Instrumento"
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
	('Voz', 'Voz', 'No Aplica', 1, TRUE, 'ocruzalegui', 'ocruzalegui', NOW(), NOW())
	,('Piano', 'Piano / teclado', 'No Aplica', 2, TRUE, 'ocruzalegui', 'ocruzalegui', NOW(), NOW())
	,('GuitarraAcustica', 'Guitarra acústica', 'No Aplica', 3, TRUE, 'ocruzalegui', 'ocruzalegui', NOW(), NOW())
	,('GuitarraElectrica', 'Guitarra eléctrica', 'No Aplica', 4, TRUE, 'ocruzalegui', 'ocruzalegui', NOW(), NOW())
	,('Bajo', 'Bajo', 'No Aplica', 5, TRUE, 'ocruzalegui', 'ocruzalegui', NOW(), NOW())
	,('Bateria', 'Batería', 'No Aplica', 6, TRUE, 'ocruzalegui', 'ocruzalegui', NOW(), NOW())
ON CONFLICT ("Codigo") DO NOTHING;
