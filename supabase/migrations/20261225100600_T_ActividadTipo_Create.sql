/*
	Objeto: catalogo."T_ActividadTipo"
	Tipo de Cambio: CREATE TABLE
	Autor: Oscar Alonso Cruzalegui Castillo
	Fecha: 2026-12-25
	Descripcion: Clase de actividad: teoria, leccion, nivel, etc.

	Rollback:
	DROP TABLE catalogo."T_ActividadTipo";
*/
CREATE TABLE IF NOT EXISTS catalogo."T_ActividadTipo"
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
	,CONSTRAINT "PK_T_ActividadTipo" PRIMARY KEY ("Id")
	,CONSTRAINT "UQ_T_ActividadTipo_Codigo" UNIQUE ("Codigo")
);

ALTER TABLE catalogo."T_ActividadTipo" ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "POL_TActividadTipo_Select" ON catalogo."T_ActividadTipo";
CREATE POLICY "POL_TActividadTipo_Select" ON catalogo."T_ActividadTipo"
	FOR SELECT
	TO authenticated
	USING ("Estado" = TRUE);

REVOKE ALL ON catalogo."T_ActividadTipo" FROM PUBLIC, anon, authenticated;
GRANT SELECT ON catalogo."T_ActividadTipo" TO authenticated;

COMMENT ON TABLE catalogo."T_ActividadTipo" IS 'Clase de actividad: teoria, leccion, nivel, etc.';
COMMENT ON COLUMN catalogo."T_ActividadTipo"."Id" IS 'Identificador de la fila.';
COMMENT ON COLUMN catalogo."T_ActividadTipo"."Codigo" IS 'Codigo fijo que une la app con esta fila. Publicado, no se cambia.';
COMMENT ON COLUMN catalogo."T_ActividadTipo"."Nombre" IS 'Nombre visible.';
COMMENT ON COLUMN catalogo."T_ActividadTipo"."Descripcion" IS 'Que representa; No Aplica si el nombre basta.';
COMMENT ON COLUMN catalogo."T_ActividadTipo"."Orden" IS 'Posicion en que se muestra.';
COMMENT ON COLUMN catalogo."T_ActividadTipo"."Estado" IS 'Borrado logico: TRUE vigente, FALSE dado de baja.';
COMMENT ON COLUMN catalogo."T_ActividadTipo"."UsuarioCreacion" IS 'Quien creo la fila: auth.uid() desde la app, usuario del desarrollador en migraciones.';
COMMENT ON COLUMN catalogo."T_ActividadTipo"."UsuarioModificacion" IS 'Quien hizo la ultima modificacion.';
COMMENT ON COLUMN catalogo."T_ActividadTipo"."FechaCreacion" IS 'Fecha y hora en que se creo la fila en el servidor (UTC).';
COMMENT ON COLUMN catalogo."T_ActividadTipo"."FechaModificacion" IS 'Fecha y hora de la ultima modificacion (UTC).';

INSERT INTO catalogo."T_ActividadTipo"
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
	('Teoria', 'Teoría', 'Las hojas de teoría de un módulo', 1, TRUE, 'ocruzalegui', 'ocruzalegui', NOW(), NOW())
	,('Practica', 'Práctica', 'Práctica única de un módulo sin lecciones', 2, TRUE, 'ocruzalegui', 'ocruzalegui', NOW(), NOW())
	,('Leccion', 'Lección', 'Una lección de la práctica de un módulo', 3, TRUE, 'ocruzalegui', 'ocruzalegui', NOW(), NOW())
	,('PracticaMixta', 'Práctica mixta', 'Repaso de todas las lecciones', 4, TRUE, 'ocruzalegui', 'ocruzalegui', NOW(), NOW())
	,('Nivel', 'Nivel', 'Ronda de un nivel con los anteriores', 5, TRUE, 'ocruzalegui', 'ocruzalegui', NOW(), NOW())
	,('NivelIndividual', 'Solo este nivel', 'Ronda sin los anteriores', 6, TRUE, 'ocruzalegui', 'ocruzalegui', NOW(), NOW())
ON CONFLICT ("Codigo") DO NOTHING;
