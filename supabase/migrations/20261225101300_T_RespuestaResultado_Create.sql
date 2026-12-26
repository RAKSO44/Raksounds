/*
	Objeto: catalogo."T_RespuestaResultado"
	Tipo de Cambio: CREATE TABLE
	Autor: Oscar Alonso Cruzalegui Castillo
	Fecha: 2026-12-25
	Descripcion: Como se califico una respuesta.

	Rollback:
	DROP TABLE catalogo."T_RespuestaResultado";
*/
CREATE TABLE IF NOT EXISTS catalogo."T_RespuestaResultado"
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
	,CONSTRAINT "PK_T_RespuestaResultado" PRIMARY KEY ("Id")
	,CONSTRAINT "UQ_T_RespuestaResultado_Codigo" UNIQUE ("Codigo")
);

ALTER TABLE catalogo."T_RespuestaResultado" ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "POL_TRespuestaResultado_Select" ON catalogo."T_RespuestaResultado";
CREATE POLICY "POL_TRespuestaResultado_Select" ON catalogo."T_RespuestaResultado"
	FOR SELECT
	TO authenticated
	USING ("Estado" = TRUE);

REVOKE ALL ON catalogo."T_RespuestaResultado" FROM PUBLIC, anon, authenticated;
GRANT SELECT ON catalogo."T_RespuestaResultado" TO authenticated;

COMMENT ON TABLE catalogo."T_RespuestaResultado" IS 'Como se califico una respuesta.';
COMMENT ON COLUMN catalogo."T_RespuestaResultado"."Id" IS 'Identificador de la fila.';
COMMENT ON COLUMN catalogo."T_RespuestaResultado"."Codigo" IS 'Codigo fijo que une la app con esta fila. Publicado, no se cambia.';
COMMENT ON COLUMN catalogo."T_RespuestaResultado"."Nombre" IS 'Nombre visible.';
COMMENT ON COLUMN catalogo."T_RespuestaResultado"."Descripcion" IS 'Que representa; No Aplica si el nombre basta.';
COMMENT ON COLUMN catalogo."T_RespuestaResultado"."Orden" IS 'Posicion en que se muestra.';
COMMENT ON COLUMN catalogo."T_RespuestaResultado"."Estado" IS 'Borrado logico: TRUE vigente, FALSE dado de baja.';
COMMENT ON COLUMN catalogo."T_RespuestaResultado"."UsuarioCreacion" IS 'Quien creo la fila: auth.uid() desde la app, usuario del desarrollador en migraciones.';
COMMENT ON COLUMN catalogo."T_RespuestaResultado"."UsuarioModificacion" IS 'Quien hizo la ultima modificacion.';
COMMENT ON COLUMN catalogo."T_RespuestaResultado"."FechaCreacion" IS 'Fecha y hora en que se creo la fila en el servidor (UTC).';
COMMENT ON COLUMN catalogo."T_RespuestaResultado"."FechaModificacion" IS 'Fecha y hora de la ultima modificacion (UTC).';

INSERT INTO catalogo."T_RespuestaResultado"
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
	('Correcto', 'Correcto', 'Acierto completo', 1, TRUE, 'ocruzalegui', 'ocruzalegui', NOW(), NOW())
	,('Casi', 'Casi', 'Entonacion: la nota pedida, desafinada. Vale medio acierto', 2, TRUE, 'ocruzalegui', 'ocruzalegui', NOW(), NOW())
	,('Incorrecto', 'Incorrecto', 'Fallo', 3, TRUE, 'ocruzalegui', 'ocruzalegui', NOW(), NOW())
ON CONFLICT ("Codigo") DO NOTHING;
