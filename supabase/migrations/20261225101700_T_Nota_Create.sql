/*
	Objeto: catalogo."T_Nota"
	Tipo de Cambio: CREATE TABLE
	Autor: Oscar Alonso Cruzalegui Castillo
	Fecha: 2026-12-25
	Descripcion: Las 12 notas base de la app, con el nombre con que se muestran.

	Rollback:
	DROP TABLE catalogo."T_Nota";
*/
CREATE TABLE IF NOT EXISTS catalogo."T_Nota"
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
	,CONSTRAINT "PK_T_Nota" PRIMARY KEY ("Id")
	,CONSTRAINT "UQ_T_Nota_Codigo" UNIQUE ("Codigo")
);

ALTER TABLE catalogo."T_Nota" ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "POL_TNota_Select" ON catalogo."T_Nota";
CREATE POLICY "POL_TNota_Select" ON catalogo."T_Nota"
	FOR SELECT
	TO authenticated
	USING ("Estado" = TRUE);

REVOKE ALL ON catalogo."T_Nota" FROM PUBLIC, anon, authenticated;
GRANT SELECT ON catalogo."T_Nota" TO authenticated;

COMMENT ON TABLE catalogo."T_Nota" IS 'Las 12 notas base de la app, con el nombre con que se muestran.';
COMMENT ON COLUMN catalogo."T_Nota"."Id" IS 'Identificador de la fila.';
COMMENT ON COLUMN catalogo."T_Nota"."Codigo" IS 'Codigo fijo que une la app con esta fila. Publicado, no se cambia.';
COMMENT ON COLUMN catalogo."T_Nota"."Nombre" IS 'Nombre visible.';
COMMENT ON COLUMN catalogo."T_Nota"."Descripcion" IS 'Que representa; No Aplica si el nombre basta.';
COMMENT ON COLUMN catalogo."T_Nota"."Orden" IS 'Posicion en que se muestra.';
COMMENT ON COLUMN catalogo."T_Nota"."Estado" IS 'Borrado logico: TRUE vigente, FALSE dado de baja.';
COMMENT ON COLUMN catalogo."T_Nota"."UsuarioCreacion" IS 'Quien creo la fila: auth.uid() desde la app, usuario del desarrollador en migraciones.';
COMMENT ON COLUMN catalogo."T_Nota"."UsuarioModificacion" IS 'Quien hizo la ultima modificacion.';
COMMENT ON COLUMN catalogo."T_Nota"."FechaCreacion" IS 'Fecha y hora en que se creo la fila en el servidor (UTC).';
COMMENT ON COLUMN catalogo."T_Nota"."FechaModificacion" IS 'Fecha y hora de la ultima modificacion (UTC).';

INSERT INTO catalogo."T_Nota"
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
	('Do', 'C', 'No Aplica', 1, TRUE, 'ocruzalegui', 'ocruzalegui', NOW(), NOW())
	,('DoSostenido', 'C♯', 'No Aplica', 2, TRUE, 'ocruzalegui', 'ocruzalegui', NOW(), NOW())
	,('Re', 'D', 'No Aplica', 3, TRUE, 'ocruzalegui', 'ocruzalegui', NOW(), NOW())
	,('MiBemol', 'E♭', 'No Aplica', 4, TRUE, 'ocruzalegui', 'ocruzalegui', NOW(), NOW())
	,('Mi', 'E', 'No Aplica', 5, TRUE, 'ocruzalegui', 'ocruzalegui', NOW(), NOW())
	,('Fa', 'F', 'No Aplica', 6, TRUE, 'ocruzalegui', 'ocruzalegui', NOW(), NOW())
	,('FaSostenido', 'F♯', 'No Aplica', 7, TRUE, 'ocruzalegui', 'ocruzalegui', NOW(), NOW())
	,('Sol', 'G', 'No Aplica', 8, TRUE, 'ocruzalegui', 'ocruzalegui', NOW(), NOW())
	,('LaBemol', 'A♭', 'No Aplica', 9, TRUE, 'ocruzalegui', 'ocruzalegui', NOW(), NOW())
	,('La', 'A', 'No Aplica', 10, TRUE, 'ocruzalegui', 'ocruzalegui', NOW(), NOW())
	,('SiBemol', 'B♭', 'No Aplica', 11, TRUE, 'ocruzalegui', 'ocruzalegui', NOW(), NOW())
	,('Si', 'B', 'No Aplica', 12, TRUE, 'ocruzalegui', 'ocruzalegui', NOW(), NOW())
ON CONFLICT ("Codigo") DO NOTHING;
