/*
	Objeto: catalogo."T_EjercicioMecanica"
	Tipo de Cambio: CREATE TABLE
	Autor: Oscar Alonso Cruzalegui Castillo
	Fecha: 2026-12-25
	Descripcion: Como se responde un ejercicio: eligiendo, ordenando, tocando, cantando, etc.

	Rollback:
	DROP TABLE catalogo."T_EjercicioMecanica";
*/
CREATE TABLE IF NOT EXISTS catalogo."T_EjercicioMecanica"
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
	,CONSTRAINT "PK_T_EjercicioMecanica" PRIMARY KEY ("Id")
	,CONSTRAINT "UQ_T_EjercicioMecanica_Codigo" UNIQUE ("Codigo")
);

ALTER TABLE catalogo."T_EjercicioMecanica" ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "POL_TEjercicioMecanica_Select" ON catalogo."T_EjercicioMecanica";
CREATE POLICY "POL_TEjercicioMecanica_Select" ON catalogo."T_EjercicioMecanica"
	FOR SELECT
	TO authenticated
	USING ("Estado" = TRUE);

REVOKE ALL ON catalogo."T_EjercicioMecanica" FROM PUBLIC, anon, authenticated;
GRANT SELECT ON catalogo."T_EjercicioMecanica" TO authenticated;

COMMENT ON TABLE catalogo."T_EjercicioMecanica" IS 'Como se responde un ejercicio: eligiendo, ordenando, tocando, cantando, etc.';
COMMENT ON COLUMN catalogo."T_EjercicioMecanica"."Id" IS 'Identificador de la fila.';
COMMENT ON COLUMN catalogo."T_EjercicioMecanica"."Codigo" IS 'Codigo fijo que une la app con esta fila. Publicado, no se cambia.';
COMMENT ON COLUMN catalogo."T_EjercicioMecanica"."Nombre" IS 'Nombre visible.';
COMMENT ON COLUMN catalogo."T_EjercicioMecanica"."Descripcion" IS 'Que representa; No Aplica si el nombre basta.';
COMMENT ON COLUMN catalogo."T_EjercicioMecanica"."Orden" IS 'Posicion en que se muestra.';
COMMENT ON COLUMN catalogo."T_EjercicioMecanica"."Estado" IS 'Borrado logico: TRUE vigente, FALSE dado de baja.';
COMMENT ON COLUMN catalogo."T_EjercicioMecanica"."UsuarioCreacion" IS 'Quien creo la fila: auth.uid() desde la app, usuario del desarrollador en migraciones.';
COMMENT ON COLUMN catalogo."T_EjercicioMecanica"."UsuarioModificacion" IS 'Quien hizo la ultima modificacion.';
COMMENT ON COLUMN catalogo."T_EjercicioMecanica"."FechaCreacion" IS 'Fecha y hora en que se creo la fila en el servidor (UTC).';
COMMENT ON COLUMN catalogo."T_EjercicioMecanica"."FechaModificacion" IS 'Fecha y hora de la ultima modificacion (UTC).';

INSERT INTO catalogo."T_EjercicioMecanica"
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
	('ElegirOpcion', 'Elegir una opción', 'No Aplica', 1, TRUE, 'ocruzalegui', 'ocruzalegui', NOW(), NOW())
	,('ElegirSonido', 'Elegir un sonido', 'No Aplica', 2, TRUE, 'ocruzalegui', 'ocruzalegui', NOW(), NOW())
	,('ElegirTempo', 'Elegir un pulso', 'No Aplica', 3, TRUE, 'ocruzalegui', 'ocruzalegui', NOW(), NOW())
	,('Ordenar', 'Ordenar fichas', 'No Aplica', 4, TRUE, 'ocruzalegui', 'ocruzalegui', NOW(), NOW())
	,('MarcarVarios', 'Marcar varios sonidos', 'No Aplica', 5, TRUE, 'ocruzalegui', 'ocruzalegui', NOW(), NOW())
	,('TocarPulso', 'Tocar TAP', 'No Aplica', 6, TRUE, 'ocruzalegui', 'ocruzalegui', NOW(), NOW())
	,('LlenarBarra', 'Llenar una barra con figuras', 'No Aplica', 7, TRUE, 'ocruzalegui', 'ocruzalegui', NOW(), NOW())
	,('PonerBarras', 'Poner barras de compás', 'No Aplica', 8, TRUE, 'ocruzalegui', 'ocruzalegui', NOW(), NOW())
	,('Silenciar', 'Silenciar notas', 'No Aplica', 9, TRUE, 'ocruzalegui', 'ocruzalegui', NOW(), NOW())
	,('Ligar', 'Ligar notas', 'No Aplica', 10, TRUE, 'ocruzalegui', 'ocruzalegui', NOW(), NOW())
	,('Cantar', 'Cantar', 'No Aplica', 11, TRUE, 'ocruzalegui', 'ocruzalegui', NOW(), NOW())
ON CONFLICT ("Codigo") DO NOTHING;
