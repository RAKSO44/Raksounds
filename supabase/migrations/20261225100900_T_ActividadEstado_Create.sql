/*
	Objeto: catalogo."T_ActividadEstado"
	Tipo de Cambio: CREATE TABLE
	Autor: Oscar Alonso Cruzalegui Castillo
	Fecha: 2026-12-25
	Descripcion: Como acabo una actividad empezada.

	Rollback:
	DROP TABLE catalogo."T_ActividadEstado";
*/
CREATE TABLE IF NOT EXISTS catalogo."T_ActividadEstado"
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
	,CONSTRAINT "PK_T_ActividadEstado" PRIMARY KEY ("Id")
	,CONSTRAINT "UQ_T_ActividadEstado_Codigo" UNIQUE ("Codigo")
);

ALTER TABLE catalogo."T_ActividadEstado" ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "POL_TActividadEstado_Select" ON catalogo."T_ActividadEstado";
CREATE POLICY "POL_TActividadEstado_Select" ON catalogo."T_ActividadEstado"
	FOR SELECT
	TO authenticated
	USING ("Estado" = TRUE);

REVOKE ALL ON catalogo."T_ActividadEstado" FROM PUBLIC, anon, authenticated;
GRANT SELECT ON catalogo."T_ActividadEstado" TO authenticated;

COMMENT ON TABLE catalogo."T_ActividadEstado" IS 'Como acabo una actividad empezada.';
COMMENT ON COLUMN catalogo."T_ActividadEstado"."Id" IS 'Identificador de la fila.';
COMMENT ON COLUMN catalogo."T_ActividadEstado"."Codigo" IS 'Codigo fijo que une la app con esta fila. Publicado, no se cambia.';
COMMENT ON COLUMN catalogo."T_ActividadEstado"."Nombre" IS 'Nombre visible.';
COMMENT ON COLUMN catalogo."T_ActividadEstado"."Descripcion" IS 'Que representa; No Aplica si el nombre basta.';
COMMENT ON COLUMN catalogo."T_ActividadEstado"."Orden" IS 'Posicion en que se muestra.';
COMMENT ON COLUMN catalogo."T_ActividadEstado"."Estado" IS 'Borrado logico: TRUE vigente, FALSE dado de baja.';
COMMENT ON COLUMN catalogo."T_ActividadEstado"."UsuarioCreacion" IS 'Quien creo la fila: auth.uid() desde la app, usuario del desarrollador en migraciones.';
COMMENT ON COLUMN catalogo."T_ActividadEstado"."UsuarioModificacion" IS 'Quien hizo la ultima modificacion.';
COMMENT ON COLUMN catalogo."T_ActividadEstado"."FechaCreacion" IS 'Fecha y hora en que se creo la fila en el servidor (UTC).';
COMMENT ON COLUMN catalogo."T_ActividadEstado"."FechaModificacion" IS 'Fecha y hora de la ultima modificacion (UTC).';

INSERT INTO catalogo."T_ActividadEstado"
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
	('Terminada', 'Terminada', 'Se llego al final', 1, TRUE, 'ocruzalegui', 'ocruzalegui', NOW(), NOW())
	,('Abandonada', 'Abandonada', 'Se salio antes del final: no da experiencia ni cuenta para el progreso', 2, TRUE, 'ocruzalegui', 'ocruzalegui', NOW(), NOW())
ON CONFLICT ("Codigo") DO NOTHING;
