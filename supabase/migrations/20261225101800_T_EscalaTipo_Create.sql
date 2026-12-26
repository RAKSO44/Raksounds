/*
	Objeto: catalogo."T_EscalaTipo"
	Tipo de Cambio: CREATE TABLE
	Autor: Oscar Alonso Cruzalegui Castillo
	Fecha: 2026-12-25
	Descripcion: Escalas y arpegios de la Libreria.

	Rollback:
	DROP TABLE catalogo."T_EscalaTipo";
*/
CREATE TABLE IF NOT EXISTS catalogo."T_EscalaTipo"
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
	,CONSTRAINT "PK_T_EscalaTipo" PRIMARY KEY ("Id")
	,CONSTRAINT "UQ_T_EscalaTipo_Codigo" UNIQUE ("Codigo")
);

ALTER TABLE catalogo."T_EscalaTipo" ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "POL_TEscalaTipo_Select" ON catalogo."T_EscalaTipo";
CREATE POLICY "POL_TEscalaTipo_Select" ON catalogo."T_EscalaTipo"
	FOR SELECT
	TO authenticated
	USING ("Estado" = TRUE);

REVOKE ALL ON catalogo."T_EscalaTipo" FROM PUBLIC, anon, authenticated;
GRANT SELECT ON catalogo."T_EscalaTipo" TO authenticated;

COMMENT ON TABLE catalogo."T_EscalaTipo" IS 'Escalas y arpegios de la Libreria.';
COMMENT ON COLUMN catalogo."T_EscalaTipo"."Id" IS 'Identificador de la fila.';
COMMENT ON COLUMN catalogo."T_EscalaTipo"."Codigo" IS 'Codigo fijo que une la app con esta fila. Publicado, no se cambia.';
COMMENT ON COLUMN catalogo."T_EscalaTipo"."Nombre" IS 'Nombre visible.';
COMMENT ON COLUMN catalogo."T_EscalaTipo"."Descripcion" IS 'Que representa; No Aplica si el nombre basta.';
COMMENT ON COLUMN catalogo."T_EscalaTipo"."Orden" IS 'Posicion en que se muestra.';
COMMENT ON COLUMN catalogo."T_EscalaTipo"."Estado" IS 'Borrado logico: TRUE vigente, FALSE dado de baja.';
COMMENT ON COLUMN catalogo."T_EscalaTipo"."UsuarioCreacion" IS 'Quien creo la fila: auth.uid() desde la app, usuario del desarrollador en migraciones.';
COMMENT ON COLUMN catalogo."T_EscalaTipo"."UsuarioModificacion" IS 'Quien hizo la ultima modificacion.';
COMMENT ON COLUMN catalogo."T_EscalaTipo"."FechaCreacion" IS 'Fecha y hora en que se creo la fila en el servidor (UTC).';
COMMENT ON COLUMN catalogo."T_EscalaTipo"."FechaModificacion" IS 'Fecha y hora de la ultima modificacion (UTC).';

INSERT INTO catalogo."T_EscalaTipo"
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
	('EscalaMayorNatural', 'Escala natural mayor', 'No Aplica', 1, TRUE, 'ocruzalegui', 'ocruzalegui', NOW(), NOW())
	,('ArpegioMayor', 'Arpegio mayor', 'No Aplica', 2, TRUE, 'ocruzalegui', 'ocruzalegui', NOW(), NOW())
	,('EscalaMayorArmonica', 'Escala armónica mayor', 'No Aplica', 3, TRUE, 'ocruzalegui', 'ocruzalegui', NOW(), NOW())
	,('EscalaMayorMelodica', 'Escala melódica mayor', 'No Aplica', 4, TRUE, 'ocruzalegui', 'ocruzalegui', NOW(), NOW())
	,('EscalaMenorNatural', 'Escala natural menor', 'No Aplica', 5, TRUE, 'ocruzalegui', 'ocruzalegui', NOW(), NOW())
	,('ArpegioMenor', 'Arpegio menor', 'No Aplica', 6, TRUE, 'ocruzalegui', 'ocruzalegui', NOW(), NOW())
	,('EscalaMenorArmonica', 'Escala armónica menor', 'No Aplica', 7, TRUE, 'ocruzalegui', 'ocruzalegui', NOW(), NOW())
	,('EscalaMenorMelodica', 'Escala melódica menor', 'No Aplica', 8, TRUE, 'ocruzalegui', 'ocruzalegui', NOW(), NOW())
ON CONFLICT ("Codigo") DO NOTHING;
