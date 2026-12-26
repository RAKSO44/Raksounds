/*
	Objeto: catalogo."T_Seccion"
	Tipo de Cambio: CREATE TABLE
	Autor: Oscar Alonso Cruzalegui Castillo
	Fecha: 2026-12-25
	Descripcion: Parte de la app a la que pertenece un grupo de actividades.

	Rollback:
	DROP TABLE catalogo."T_Seccion";
*/
CREATE TABLE IF NOT EXISTS catalogo."T_Seccion"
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
	,CONSTRAINT "PK_T_Seccion" PRIMARY KEY ("Id")
	,CONSTRAINT "UQ_T_Seccion_Codigo" UNIQUE ("Codigo")
);

ALTER TABLE catalogo."T_Seccion" ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "POL_TSeccion_Select" ON catalogo."T_Seccion";
CREATE POLICY "POL_TSeccion_Select" ON catalogo."T_Seccion"
	FOR SELECT
	TO authenticated
	USING ("Estado" = TRUE);

REVOKE ALL ON catalogo."T_Seccion" FROM PUBLIC, anon, authenticated;
GRANT SELECT ON catalogo."T_Seccion" TO authenticated;

COMMENT ON TABLE catalogo."T_Seccion" IS 'Parte de la app a la que pertenece un grupo de actividades.';
COMMENT ON COLUMN catalogo."T_Seccion"."Id" IS 'Identificador de la fila.';
COMMENT ON COLUMN catalogo."T_Seccion"."Codigo" IS 'Codigo fijo que une la app con esta fila. Publicado, no se cambia.';
COMMENT ON COLUMN catalogo."T_Seccion"."Nombre" IS 'Nombre visible.';
COMMENT ON COLUMN catalogo."T_Seccion"."Descripcion" IS 'Que representa; No Aplica si el nombre basta.';
COMMENT ON COLUMN catalogo."T_Seccion"."Orden" IS 'Posicion en que se muestra.';
COMMENT ON COLUMN catalogo."T_Seccion"."Estado" IS 'Borrado logico: TRUE vigente, FALSE dado de baja.';
COMMENT ON COLUMN catalogo."T_Seccion"."UsuarioCreacion" IS 'Quien creo la fila: auth.uid() desde la app, usuario del desarrollador en migraciones.';
COMMENT ON COLUMN catalogo."T_Seccion"."UsuarioModificacion" IS 'Quien hizo la ultima modificacion.';
COMMENT ON COLUMN catalogo."T_Seccion"."FechaCreacion" IS 'Fecha y hora en que se creo la fila en el servidor (UTC).';
COMMENT ON COLUMN catalogo."T_Seccion"."FechaModificacion" IS 'Fecha y hora de la ultima modificacion (UTC).';

INSERT INTO catalogo."T_Seccion"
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
	('Ruta', 'Ruta de aprendizaje', 'Módulos del Home', 1, TRUE, 'ocruzalegui', 'ocruzalegui', NOW(), NOW())
	,('Ejercicios', 'Ejercicios', 'Rondas auditivas y de entonación', 2, TRUE, 'ocruzalegui', 'ocruzalegui', NOW(), NOW())
ON CONFLICT ("Codigo") DO NOTHING;
