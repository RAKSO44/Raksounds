/*
	Objeto: catalogo."T_Intervalo"
	Tipo de Cambio: CREATE TABLE
	Autor: Oscar Alonso Cruzalegui Castillo
	Fecha: 2026-12-25
	Descripcion: Intervalos musicales ascendentes, del unisono a la octava.

	Rollback:
	DROP TABLE catalogo."T_Intervalo";
*/
CREATE TABLE IF NOT EXISTS catalogo."T_Intervalo"
(
	"Id" INTEGER GENERATED ALWAYS AS IDENTITY
	,"Codigo" VARCHAR(50) NOT NULL
	,"Nombre" VARCHAR(100) NOT NULL
	,"Descripcion" TEXT NOT NULL
	,"Orden" INTEGER NOT NULL
	,"TotalSemitono" INTEGER NOT NULL
	,"Estado" BOOLEAN NOT NULL
	,"UsuarioCreacion" VARCHAR(50) NOT NULL
	,"UsuarioModificacion" VARCHAR(50) NOT NULL
	,"FechaCreacion" TIMESTAMPTZ NOT NULL
	,"FechaModificacion" TIMESTAMPTZ NOT NULL
	,CONSTRAINT "PK_T_Intervalo" PRIMARY KEY ("Id")
	,CONSTRAINT "UQ_T_Intervalo_Codigo" UNIQUE ("Codigo")
);

ALTER TABLE catalogo."T_Intervalo" ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "POL_TIntervalo_Select" ON catalogo."T_Intervalo";
CREATE POLICY "POL_TIntervalo_Select" ON catalogo."T_Intervalo"
	FOR SELECT
	TO authenticated
	USING ("Estado" = TRUE);

REVOKE ALL ON catalogo."T_Intervalo" FROM PUBLIC, anon, authenticated;
GRANT SELECT ON catalogo."T_Intervalo" TO authenticated;

COMMENT ON TABLE catalogo."T_Intervalo" IS 'Intervalos musicales ascendentes, del unisono a la octava.';
COMMENT ON COLUMN catalogo."T_Intervalo"."Id" IS 'Identificador de la fila.';
COMMENT ON COLUMN catalogo."T_Intervalo"."Codigo" IS 'Codigo fijo que une la app con esta fila. Publicado, no se cambia.';
COMMENT ON COLUMN catalogo."T_Intervalo"."Nombre" IS 'Nombre visible.';
COMMENT ON COLUMN catalogo."T_Intervalo"."Descripcion" IS 'Que representa; No Aplica si el nombre basta.';
COMMENT ON COLUMN catalogo."T_Intervalo"."Orden" IS 'Posicion en que se muestra.';
COMMENT ON COLUMN catalogo."T_Intervalo"."TotalSemitono" IS 'Distancia desde la nota base, en semitonos.';
COMMENT ON COLUMN catalogo."T_Intervalo"."Estado" IS 'Borrado logico: TRUE vigente, FALSE dado de baja.';
COMMENT ON COLUMN catalogo."T_Intervalo"."UsuarioCreacion" IS 'Quien creo la fila: auth.uid() desde la app, usuario del desarrollador en migraciones.';
COMMENT ON COLUMN catalogo."T_Intervalo"."UsuarioModificacion" IS 'Quien hizo la ultima modificacion.';
COMMENT ON COLUMN catalogo."T_Intervalo"."FechaCreacion" IS 'Fecha y hora en que se creo la fila en el servidor (UTC).';
COMMENT ON COLUMN catalogo."T_Intervalo"."FechaModificacion" IS 'Fecha y hora de la ultima modificacion (UTC).';

INSERT INTO catalogo."T_Intervalo"
(
	"Codigo"
	,"Nombre"
	,"Descripcion"
	,"Orden"
	,"TotalSemitono"
	,"Estado"
	,"UsuarioCreacion"
	,"UsuarioModificacion"
	,"FechaCreacion"
	,"FechaModificacion"
)
VALUES
	('Unisono', 'Unísono', 'No Aplica', 1, 0, TRUE, 'ocruzalegui', 'ocruzalegui', NOW(), NOW())
	,('SegundaMenor', '2ª menor', 'No Aplica', 2, 1, TRUE, 'ocruzalegui', 'ocruzalegui', NOW(), NOW())
	,('SegundaMayor', '2ª mayor', 'No Aplica', 3, 2, TRUE, 'ocruzalegui', 'ocruzalegui', NOW(), NOW())
	,('TerceraMenor', '3ª menor', 'No Aplica', 4, 3, TRUE, 'ocruzalegui', 'ocruzalegui', NOW(), NOW())
	,('TerceraMayor', '3ª mayor', 'No Aplica', 5, 4, TRUE, 'ocruzalegui', 'ocruzalegui', NOW(), NOW())
	,('CuartaJusta', '4ª justa', 'No Aplica', 6, 5, TRUE, 'ocruzalegui', 'ocruzalegui', NOW(), NOW())
	,('Tritono', 'Tritono', 'No Aplica', 7, 6, TRUE, 'ocruzalegui', 'ocruzalegui', NOW(), NOW())
	,('QuintaJusta', '5ª justa', 'No Aplica', 8, 7, TRUE, 'ocruzalegui', 'ocruzalegui', NOW(), NOW())
	,('SextaMenor', '6ª menor', 'No Aplica', 9, 8, TRUE, 'ocruzalegui', 'ocruzalegui', NOW(), NOW())
	,('SextaMayor', '6ª mayor', 'No Aplica', 10, 9, TRUE, 'ocruzalegui', 'ocruzalegui', NOW(), NOW())
	,('SeptimaMenor', '7ª menor', 'No Aplica', 11, 10, TRUE, 'ocruzalegui', 'ocruzalegui', NOW(), NOW())
	,('SeptimaMayor', '7ª mayor', 'No Aplica', 12, 11, TRUE, 'ocruzalegui', 'ocruzalegui', NOW(), NOW())
	,('OctavaJusta', '8ª justa', 'No Aplica', 13, 12, TRUE, 'ocruzalegui', 'ocruzalegui', NOW(), NOW())
ON CONFLICT ("Codigo") DO NOTHING;
