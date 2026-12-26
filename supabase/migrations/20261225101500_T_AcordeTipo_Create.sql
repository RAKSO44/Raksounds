/*
	Objeto: catalogo."T_AcordeTipo"
	Tipo de Cambio: CREATE TABLE
	Autor: Oscar Alonso Cruzalegui Castillo
	Fecha: 2026-12-25
	Descripcion: Lo que suena a la vez en la entonacion de notas: una nota, dos o un acorde.

	Rollback:
	DROP TABLE catalogo."T_AcordeTipo";
*/
CREATE TABLE IF NOT EXISTS catalogo."T_AcordeTipo"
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
	,CONSTRAINT "PK_T_AcordeTipo" PRIMARY KEY ("Id")
	,CONSTRAINT "UQ_T_AcordeTipo_Codigo" UNIQUE ("Codigo")
);

ALTER TABLE catalogo."T_AcordeTipo" ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "POL_TAcordeTipo_Select" ON catalogo."T_AcordeTipo";
CREATE POLICY "POL_TAcordeTipo_Select" ON catalogo."T_AcordeTipo"
	FOR SELECT
	TO authenticated
	USING ("Estado" = TRUE);

REVOKE ALL ON catalogo."T_AcordeTipo" FROM PUBLIC, anon, authenticated;
GRANT SELECT ON catalogo."T_AcordeTipo" TO authenticated;

COMMENT ON TABLE catalogo."T_AcordeTipo" IS 'Lo que suena a la vez en la entonacion de notas: una nota, dos o un acorde.';
COMMENT ON COLUMN catalogo."T_AcordeTipo"."Id" IS 'Identificador de la fila.';
COMMENT ON COLUMN catalogo."T_AcordeTipo"."Codigo" IS 'Codigo fijo que une la app con esta fila. Publicado, no se cambia.';
COMMENT ON COLUMN catalogo."T_AcordeTipo"."Nombre" IS 'Nombre visible.';
COMMENT ON COLUMN catalogo."T_AcordeTipo"."Descripcion" IS 'Que representa; No Aplica si el nombre basta.';
COMMENT ON COLUMN catalogo."T_AcordeTipo"."Orden" IS 'Posicion en que se muestra.';
COMMENT ON COLUMN catalogo."T_AcordeTipo"."Estado" IS 'Borrado logico: TRUE vigente, FALSE dado de baja.';
COMMENT ON COLUMN catalogo."T_AcordeTipo"."UsuarioCreacion" IS 'Quien creo la fila: auth.uid() desde la app, usuario del desarrollador en migraciones.';
COMMENT ON COLUMN catalogo."T_AcordeTipo"."UsuarioModificacion" IS 'Quien hizo la ultima modificacion.';
COMMENT ON COLUMN catalogo."T_AcordeTipo"."FechaCreacion" IS 'Fecha y hora en que se creo la fila en el servidor (UTC).';
COMMENT ON COLUMN catalogo."T_AcordeTipo"."FechaModificacion" IS 'Fecha y hora de la ultima modificacion (UTC).';

INSERT INTO catalogo."T_AcordeTipo"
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
	('NotaSola', 'Una sola nota', 'No Aplica', 1, TRUE, 'ocruzalegui', 'ocruzalegui', NOW(), NOW())
	,('DiadaTerceraMayor', 'Dos notas a una 3ª mayor', 'No Aplica', 2, TRUE, 'ocruzalegui', 'ocruzalegui', NOW(), NOW())
	,('DiadaTerceraMenor', 'Dos notas a una 3ª menor', 'No Aplica', 3, TRUE, 'ocruzalegui', 'ocruzalegui', NOW(), NOW())
	,('DiadaQuinta', 'Dos notas a una 5ª justa', 'No Aplica', 4, TRUE, 'ocruzalegui', 'ocruzalegui', NOW(), NOW())
	,('TriadaMayor', 'Tríada mayor', 'No Aplica', 5, TRUE, 'ocruzalegui', 'ocruzalegui', NOW(), NOW())
	,('TriadaMenor', 'Tríada menor', 'No Aplica', 6, TRUE, 'ocruzalegui', 'ocruzalegui', NOW(), NOW())
	,('SeptimaMayor', 'Séptima mayor', 'No Aplica', 7, TRUE, 'ocruzalegui', 'ocruzalegui', NOW(), NOW())
	,('SeptimaMenor', 'Séptima menor', 'No Aplica', 8, TRUE, 'ocruzalegui', 'ocruzalegui', NOW(), NOW())
	,('SeptimaDominante', 'Séptima de dominante', 'No Aplica', 9, TRUE, 'ocruzalegui', 'ocruzalegui', NOW(), NOW())
ON CONFLICT ("Codigo") DO NOTHING;
