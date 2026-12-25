/*
	Objeto: catalogo."T_ExperienciaConcepto"
	Tipo de Cambio: CREATE TABLE
	Autor: Oscar Alonso Cruzalegui Castillo
	Fecha: 2026-12-25
	Descripcion: Por que se ganan puntos de experiencia.

	Rollback:
	DROP TABLE catalogo."T_ExperienciaConcepto";
*/
CREATE TABLE IF NOT EXISTS catalogo."T_ExperienciaConcepto"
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
	,CONSTRAINT "PK_T_ExperienciaConcepto" PRIMARY KEY ("Id")
	,CONSTRAINT "UQ_T_ExperienciaConcepto_Codigo" UNIQUE ("Codigo")
);

ALTER TABLE catalogo."T_ExperienciaConcepto" ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "POL_TExperienciaConcepto_Select" ON catalogo."T_ExperienciaConcepto";
CREATE POLICY "POL_TExperienciaConcepto_Select" ON catalogo."T_ExperienciaConcepto"
	FOR SELECT
	TO authenticated
	USING ("Estado" = TRUE);

REVOKE ALL ON catalogo."T_ExperienciaConcepto" FROM PUBLIC, anon, authenticated;
GRANT SELECT ON catalogo."T_ExperienciaConcepto" TO authenticated;

COMMENT ON TABLE catalogo."T_ExperienciaConcepto" IS 'Por que se ganan puntos de experiencia.';
COMMENT ON COLUMN catalogo."T_ExperienciaConcepto"."Id" IS 'Identificador de la fila.';
COMMENT ON COLUMN catalogo."T_ExperienciaConcepto"."Codigo" IS 'Codigo fijo que une la app con esta fila. Publicado, no se cambia.';
COMMENT ON COLUMN catalogo."T_ExperienciaConcepto"."Nombre" IS 'Nombre visible.';
COMMENT ON COLUMN catalogo."T_ExperienciaConcepto"."Descripcion" IS 'Que representa; No Aplica si el nombre basta.';
COMMENT ON COLUMN catalogo."T_ExperienciaConcepto"."Orden" IS 'Posicion en que se muestra.';
COMMENT ON COLUMN catalogo."T_ExperienciaConcepto"."Estado" IS 'Borrado logico: TRUE vigente, FALSE dado de baja.';
COMMENT ON COLUMN catalogo."T_ExperienciaConcepto"."UsuarioCreacion" IS 'Quien creo la fila: auth.uid() desde la app, usuario del desarrollador en migraciones.';
COMMENT ON COLUMN catalogo."T_ExperienciaConcepto"."UsuarioModificacion" IS 'Quien hizo la ultima modificacion.';
COMMENT ON COLUMN catalogo."T_ExperienciaConcepto"."FechaCreacion" IS 'Fecha y hora en que se creo la fila en el servidor (UTC).';
COMMENT ON COLUMN catalogo."T_ExperienciaConcepto"."FechaModificacion" IS 'Fecha y hora de la ultima modificacion (UTC).';

INSERT INTO catalogo."T_ExperienciaConcepto"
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
	('Base', 'Por terminar', 'Terminar la actividad', 1, TRUE, 'ocruzalegui', 'ocruzalegui', NOW(), NOW())
	,('PrimeraVez', 'Primera vez', 'Completarla por primera vez', 2, TRUE, 'ocruzalegui', 'ocruzalegui', NOW(), NOW())
	,('Precision', 'Precisión', 'Pocos errores o ninguno', 3, TRUE, 'ocruzalegui', 'ocruzalegui', NOW(), NOW())
	,('Correccion', 'Errores corregidos', 'Corregir lo que se falló', 4, TRUE, 'ocruzalegui', 'ocruzalegui', NOW(), NOW())
	,('Repaso', 'Errores repasados', 'Resolver los fallos en el repaso final', 5, TRUE, 'ocruzalegui', 'ocruzalegui', NOW(), NOW())
ON CONFLICT ("Codigo") DO NOTHING;
