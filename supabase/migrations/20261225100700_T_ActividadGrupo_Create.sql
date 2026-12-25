/*
	Objeto: catalogo."T_ActividadGrupo"
	Tipo de Cambio: CREATE TABLE
	Autor: Oscar Alonso Cruzalegui Castillo
	Fecha: 2026-12-25
	Descripcion: Modulo de la ruta o tipo de ejercicio: lo que se compara en un informe.

	Rollback:
	DROP TABLE catalogo."T_ActividadGrupo";
*/
CREATE TABLE IF NOT EXISTS catalogo."T_ActividadGrupo"
(
	"Id" INTEGER GENERATED ALWAYS AS IDENTITY
	,"IdSeccion" INTEGER NOT NULL
	,"Codigo" VARCHAR(50) NOT NULL
	,"Nombre" VARCHAR(100) NOT NULL
	,"Descripcion" TEXT NOT NULL
	,"Orden" INTEGER NOT NULL
	,"Estado" BOOLEAN NOT NULL
	,"UsuarioCreacion" VARCHAR(50) NOT NULL
	,"UsuarioModificacion" VARCHAR(50) NOT NULL
	,"FechaCreacion" TIMESTAMPTZ NOT NULL
	,"FechaModificacion" TIMESTAMPTZ NOT NULL
	,CONSTRAINT "PK_T_ActividadGrupo" PRIMARY KEY ("Id")
	,CONSTRAINT "FK_T_ActividadGrupo_Seccion_IdSeccion" FOREIGN KEY ("IdSeccion") REFERENCES catalogo."T_Seccion" ("Id")
	,CONSTRAINT "UQ_T_ActividadGrupo_Codigo" UNIQUE ("Codigo")
);

CREATE INDEX IF NOT EXISTS "IX_TActividadGrupo_IdSeccion" ON catalogo."T_ActividadGrupo" ("IdSeccion");

ALTER TABLE catalogo."T_ActividadGrupo" ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "POL_TActividadGrupo_Select" ON catalogo."T_ActividadGrupo";
CREATE POLICY "POL_TActividadGrupo_Select" ON catalogo."T_ActividadGrupo"
	FOR SELECT
	TO authenticated
	USING ("Estado" = TRUE);

REVOKE ALL ON catalogo."T_ActividadGrupo" FROM PUBLIC, anon, authenticated;
GRANT SELECT ON catalogo."T_ActividadGrupo" TO authenticated;

COMMENT ON TABLE catalogo."T_ActividadGrupo" IS 'Modulo de la ruta o tipo de ejercicio: lo que se compara en un informe.';
COMMENT ON COLUMN catalogo."T_ActividadGrupo"."Id" IS 'Identificador de la fila.';
COMMENT ON COLUMN catalogo."T_ActividadGrupo"."IdSeccion" IS 'Seccion de la app (catalogo.T_Seccion).';
COMMENT ON COLUMN catalogo."T_ActividadGrupo"."Codigo" IS 'Codigo fijo que une la app con esta fila. Publicado, no se cambia.';
COMMENT ON COLUMN catalogo."T_ActividadGrupo"."Nombre" IS 'Nombre visible.';
COMMENT ON COLUMN catalogo."T_ActividadGrupo"."Descripcion" IS 'Que representa; No Aplica si el nombre basta.';
COMMENT ON COLUMN catalogo."T_ActividadGrupo"."Orden" IS 'Posicion en que se muestra.';
COMMENT ON COLUMN catalogo."T_ActividadGrupo"."Estado" IS 'Borrado logico: TRUE vigente, FALSE dado de baja.';
COMMENT ON COLUMN catalogo."T_ActividadGrupo"."UsuarioCreacion" IS 'Quien creo la fila: auth.uid() desde la app, usuario del desarrollador en migraciones.';
COMMENT ON COLUMN catalogo."T_ActividadGrupo"."UsuarioModificacion" IS 'Quien hizo la ultima modificacion.';
COMMENT ON COLUMN catalogo."T_ActividadGrupo"."FechaCreacion" IS 'Fecha y hora en que se creo la fila en el servidor (UTC).';
COMMENT ON COLUMN catalogo."T_ActividadGrupo"."FechaModificacion" IS 'Fecha y hora de la ultima modificacion (UTC).';

INSERT INTO catalogo."T_ActividadGrupo"
(
	"IdSeccion"
	,"Codigo"
	,"Nombre"
	,"Descripcion"
	,"Orden"
	,"Estado"
	,"UsuarioCreacion"
	,"UsuarioModificacion"
	,"FechaCreacion"
	,"FechaModificacion"
)
SELECT
	S."Id"
	,D."Codigo"
	,D."Nombre"
	,D."Descripcion"
	,D."Orden"
	,TRUE
	,'ocruzalegui'
	,'ocruzalegui'
	,NOW()
	,NOW()
FROM
	(
		VALUES
			('Ruta', 'NotasMusicales', 'Las notas musicales', 'No Aplica', 1)
			,('Ruta', 'PulsoTempo', 'Pulso y tempo', 'No Aplica', 2)
			,('Ruta', 'FigurasMusicales', 'Figuras musicales', 'No Aplica', 3)
			,('Ruta', 'CompasesMetrica', 'Compases y métrica', 'No Aplica', 4)
			,('Ruta', 'Silencios', 'Silencios', 'No Aplica', 5)
			,('Ruta', 'Prolongaciones', 'Prolongaciones', 'No Aplica', 6)
			,('Ruta', 'CompasSeisOctavos', 'El compás de 6/8', 'No Aplica', 16)
			,('Ruta', 'PatronesRitmicos1', 'Patrones rítmicos 1', 'No Aplica', 17)
			,('Ruta', 'PatronesRitmicos2', 'Patrones rítmicos 2', 'No Aplica', 18)
			,('Ejercicios', 'IdentificacionIntervalo', 'Identificación de intervalo', 'No Aplica', 1)
			,('Ejercicios', 'IdentificacionNota', 'Identificación de nota', 'No Aplica', 2)
			,('Ejercicios', 'EntonacionIntervalo', 'Entonación de intervalos', 'No Aplica', 3)
			,('Ejercicios', 'EntonacionNota', 'Entonación de notas', 'No Aplica', 4)
	) AS D ("CodigoSeccion", "Codigo", "Nombre", "Descripcion", "Orden")
INNER JOIN catalogo."T_Seccion" S ON S."Codigo" = D."CodigoSeccion"
ON CONFLICT ("Codigo") DO NOTHING;
