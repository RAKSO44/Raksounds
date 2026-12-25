/*
	Objeto: catalogo."T_Plataforma"
	Tipo de Cambio: CREATE TABLE
	Autor: Oscar Alonso Cruzalegui Castillo
	Fecha: 2026-12-25
	Descripcion: Donde corre la app.

	Rollback:
	DROP TABLE catalogo."T_Plataforma";
*/
CREATE TABLE IF NOT EXISTS catalogo."T_Plataforma"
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
	,CONSTRAINT "PK_T_Plataforma" PRIMARY KEY ("Id")
	,CONSTRAINT "UQ_T_Plataforma_Codigo" UNIQUE ("Codigo")
);

ALTER TABLE catalogo."T_Plataforma" ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "POL_TPlataforma_Select" ON catalogo."T_Plataforma";
CREATE POLICY "POL_TPlataforma_Select" ON catalogo."T_Plataforma"
	FOR SELECT
	TO authenticated
	USING ("Estado" = TRUE);

REVOKE ALL ON catalogo."T_Plataforma" FROM PUBLIC, anon, authenticated;
GRANT SELECT ON catalogo."T_Plataforma" TO authenticated;

COMMENT ON TABLE catalogo."T_Plataforma" IS 'Donde corre la app.';
COMMENT ON COLUMN catalogo."T_Plataforma"."Id" IS 'Identificador de la fila.';
COMMENT ON COLUMN catalogo."T_Plataforma"."Codigo" IS 'Codigo fijo que une la app con esta fila. Publicado, no se cambia.';
COMMENT ON COLUMN catalogo."T_Plataforma"."Nombre" IS 'Nombre visible.';
COMMENT ON COLUMN catalogo."T_Plataforma"."Descripcion" IS 'Que representa; No Aplica si el nombre basta.';
COMMENT ON COLUMN catalogo."T_Plataforma"."Orden" IS 'Posicion en que se muestra.';
COMMENT ON COLUMN catalogo."T_Plataforma"."Estado" IS 'Borrado logico: TRUE vigente, FALSE dado de baja.';
COMMENT ON COLUMN catalogo."T_Plataforma"."UsuarioCreacion" IS 'Quien creo la fila: auth.uid() desde la app, usuario del desarrollador en migraciones.';
COMMENT ON COLUMN catalogo."T_Plataforma"."UsuarioModificacion" IS 'Quien hizo la ultima modificacion.';
COMMENT ON COLUMN catalogo."T_Plataforma"."FechaCreacion" IS 'Fecha y hora en que se creo la fila en el servidor (UTC).';
COMMENT ON COLUMN catalogo."T_Plataforma"."FechaModificacion" IS 'Fecha y hora de la ultima modificacion (UTC).';

INSERT INTO catalogo."T_Plataforma"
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
	('Android', 'Android', 'No Aplica', 1, TRUE, 'ocruzalegui', 'ocruzalegui', NOW(), NOW())
	,('Ios', 'iOS', 'No Aplica', 2, TRUE, 'ocruzalegui', 'ocruzalegui', NOW(), NOW())
	,('Web', 'Web', 'No Aplica', 3, TRUE, 'ocruzalegui', 'ocruzalegui', NOW(), NOW())
ON CONFLICT ("Codigo") DO NOTHING;
