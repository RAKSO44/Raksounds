/*
	Objeto: catalogo."T_Actividad"
	Tipo de Cambio: CREATE TABLE
	Autor: Oscar Alonso Cruzalegui Castillo
	Fecha: 2026-12-25
	Descripcion: Cada cosa concreta que se puede hacer: una teoria, una leccion o un nivel.

	Rollback:
	DROP TABLE catalogo."T_Actividad";
*/
CREATE TABLE IF NOT EXISTS catalogo."T_Actividad"
(
	"Id" INTEGER GENERATED ALWAYS AS IDENTITY
	,"IdActividadGrupo" INTEGER NOT NULL
	,"IdActividadTipo" INTEGER NOT NULL
	,"Codigo" VARCHAR(50) NOT NULL
	,"Nombre" VARCHAR(100) NOT NULL
	,"Descripcion" TEXT NOT NULL
	,"Orden" INTEGER NOT NULL
	,"Estado" BOOLEAN NOT NULL
	,"UsuarioCreacion" VARCHAR(50) NOT NULL
	,"UsuarioModificacion" VARCHAR(50) NOT NULL
	,"FechaCreacion" TIMESTAMPTZ NOT NULL
	,"FechaModificacion" TIMESTAMPTZ NOT NULL
	,CONSTRAINT "PK_T_Actividad" PRIMARY KEY ("Id")
	,CONSTRAINT "FK_T_Actividad_ActividadGrupo_IdActividadGrupo" FOREIGN KEY ("IdActividadGrupo") REFERENCES catalogo."T_ActividadGrupo" ("Id")
	,CONSTRAINT "FK_T_Actividad_ActividadTipo_IdActividadTipo" FOREIGN KEY ("IdActividadTipo") REFERENCES catalogo."T_ActividadTipo" ("Id")
	,CONSTRAINT "UQ_T_Actividad_Codigo" UNIQUE ("Codigo")
);

CREATE INDEX IF NOT EXISTS "IX_TActividad_IdActividadGrupo" ON catalogo."T_Actividad" ("IdActividadGrupo");
CREATE INDEX IF NOT EXISTS "IX_TActividad_IdActividadTipo" ON catalogo."T_Actividad" ("IdActividadTipo");

ALTER TABLE catalogo."T_Actividad" ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "POL_TActividad_Select" ON catalogo."T_Actividad";
CREATE POLICY "POL_TActividad_Select" ON catalogo."T_Actividad"
	FOR SELECT
	TO authenticated
	USING ("Estado" = TRUE);

REVOKE ALL ON catalogo."T_Actividad" FROM PUBLIC, anon, authenticated;
GRANT SELECT ON catalogo."T_Actividad" TO authenticated;

COMMENT ON TABLE catalogo."T_Actividad" IS 'Cada cosa concreta que se puede hacer: una teoria, una leccion o un nivel.';
COMMENT ON COLUMN catalogo."T_Actividad"."Id" IS 'Identificador de la fila.';
COMMENT ON COLUMN catalogo."T_Actividad"."IdActividadGrupo" IS 'Modulo o tipo de ejercicio (catalogo.T_ActividadGrupo).';
COMMENT ON COLUMN catalogo."T_Actividad"."IdActividadTipo" IS 'Clase de actividad (catalogo.T_ActividadTipo).';
COMMENT ON COLUMN catalogo."T_Actividad"."Codigo" IS 'Codigo fijo que une la app con esta fila. Publicado, no se cambia.';
COMMENT ON COLUMN catalogo."T_Actividad"."Nombre" IS 'Nombre visible.';
COMMENT ON COLUMN catalogo."T_Actividad"."Descripcion" IS 'Que representa; No Aplica si el nombre basta.';
COMMENT ON COLUMN catalogo."T_Actividad"."Orden" IS 'Posicion en que se muestra.';
COMMENT ON COLUMN catalogo."T_Actividad"."Estado" IS 'Borrado logico: TRUE vigente, FALSE dado de baja.';
COMMENT ON COLUMN catalogo."T_Actividad"."UsuarioCreacion" IS 'Quien creo la fila: auth.uid() desde la app, usuario del desarrollador en migraciones.';
COMMENT ON COLUMN catalogo."T_Actividad"."UsuarioModificacion" IS 'Quien hizo la ultima modificacion.';
COMMENT ON COLUMN catalogo."T_Actividad"."FechaCreacion" IS 'Fecha y hora en que se creo la fila en el servidor (UTC).';
COMMENT ON COLUMN catalogo."T_Actividad"."FechaModificacion" IS 'Fecha y hora de la ultima modificacion (UTC).';

INSERT INTO catalogo."T_Actividad"
(
	"IdActividadGrupo"
	,"IdActividadTipo"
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
	AG."Id"
	,AT."Id"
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
			('NotasMusicales', 'Teoria', 'NotasMusicalesTeoria', 'Teoría', 'No Aplica', 1)
			,('NotasMusicales', 'Practica', 'NotasMusicalesPractica', 'Práctica', 'No Aplica', 2)
			,('PulsoTempo', 'Teoria', 'PulsoTempoTeoria', 'Teoría', 'No Aplica', 1)
			,('PulsoTempo', 'Practica', 'PulsoTempoPractica', 'Práctica', 'No Aplica', 2)
			,('FigurasMusicales', 'Teoria', 'FigurasMusicalesTeoria', 'Teoría', 'No Aplica', 1)
			,('FigurasMusicales', 'Leccion', 'FigurasMusicalesLeccion1', 'Lección 1', 'No Aplica', 2)
			,('FigurasMusicales', 'Leccion', 'FigurasMusicalesLeccion2', 'Lección 2', 'No Aplica', 3)
			,('FigurasMusicales', 'Leccion', 'FigurasMusicalesLeccion3', 'Lección 3', 'No Aplica', 4)
			,('FigurasMusicales', 'PracticaMixta', 'FigurasMusicalesPracticaMixta', 'Práctica mixta', 'No Aplica', 5)
			,('CompasesMetrica', 'Teoria', 'CompasesMetricaTeoria', 'Teoría', 'No Aplica', 1)
			,('CompasesMetrica', 'Leccion', 'CompasesMetricaLeccion1', 'Lección 1', 'No Aplica', 2)
			,('CompasesMetrica', 'Leccion', 'CompasesMetricaLeccion2', 'Lección 2', 'No Aplica', 3)
			,('CompasesMetrica', 'PracticaMixta', 'CompasesMetricaPracticaMixta', 'Práctica mixta', 'No Aplica', 4)
			,('Silencios', 'Teoria', 'SilenciosTeoria', 'Teoría', 'No Aplica', 1)
			,('Silencios', 'Leccion', 'SilenciosLeccion1', 'Lección 1', 'No Aplica', 2)
			,('Silencios', 'Leccion', 'SilenciosLeccion2', 'Lección 2', 'No Aplica', 3)
			,('Silencios', 'PracticaMixta', 'SilenciosPracticaMixta', 'Práctica mixta', 'No Aplica', 4)
			,('Prolongaciones', 'Teoria', 'ProlongacionesTeoria', 'Teoría', 'No Aplica', 1)
			,('Prolongaciones', 'Leccion', 'ProlongacionesLeccion1', 'Lección 1', 'No Aplica', 2)
			,('Prolongaciones', 'Leccion', 'ProlongacionesLeccion2', 'Lección 2', 'No Aplica', 3)
			,('Prolongaciones', 'PracticaMixta', 'ProlongacionesPracticaMixta', 'Práctica mixta', 'No Aplica', 4)
			,('CompasSeisOctavos', 'Teoria', 'CompasSeisOctavosTeoria', 'Teoría', 'No Aplica', 1)
			,('CompasSeisOctavos', 'Leccion', 'CompasSeisOctavosLeccion1', 'Lección 1', 'No Aplica', 2)
			,('CompasSeisOctavos', 'PracticaMixta', 'CompasSeisOctavosPracticaMixta', 'Práctica mixta', 'No Aplica', 3)
			,('PatronesRitmicos1', 'Teoria', 'PatronesRitmicos1Teoria', 'Teoría', 'No Aplica', 1)
			,('PatronesRitmicos2', 'Teoria', 'PatronesRitmicos2Teoria', 'Teoría', 'No Aplica', 1)
			,('IdentificacionIntervalo', 'Nivel', 'IdentificacionIntervaloNivel1', 'Nivel 1', 'No Aplica', 1)
			,('IdentificacionIntervalo', 'Nivel', 'IdentificacionIntervaloNivel2', 'Nivel 2', 'No Aplica', 2)
			,('IdentificacionIntervalo', 'Nivel', 'IdentificacionIntervaloNivel3', 'Nivel 3', 'No Aplica', 3)
			,('IdentificacionIntervalo', 'Nivel', 'IdentificacionIntervaloNivel4', 'Nivel 4', 'No Aplica', 4)
			,('IdentificacionIntervalo', 'Nivel', 'IdentificacionIntervaloNivel5', 'Nivel 5', 'No Aplica', 5)
			,('IdentificacionIntervalo', 'Nivel', 'IdentificacionIntervaloNivel6', 'Nivel 6', 'No Aplica', 6)
			,('IdentificacionNota', 'Nivel', 'IdentificacionNotaNivel1', 'Nivel 1', 'No Aplica', 1)
			,('IdentificacionNota', 'Nivel', 'IdentificacionNotaNivel2', 'Nivel 2', 'No Aplica', 2)
			,('IdentificacionNota', 'Nivel', 'IdentificacionNotaNivel3', 'Nivel 3', 'No Aplica', 3)
			,('IdentificacionNota', 'Nivel', 'IdentificacionNotaNivel4', 'Nivel 4', 'No Aplica', 4)
			,('IdentificacionNota', 'Nivel', 'IdentificacionNotaNivel5', 'Nivel 5', 'No Aplica', 5)
			,('IdentificacionNota', 'Nivel', 'IdentificacionNotaNivel6', 'Nivel 6', 'No Aplica', 6)
			,('EntonacionIntervalo', 'Nivel', 'EntonacionIntervaloNivel1', 'Nivel 1', 'No Aplica', 1)
			,('EntonacionIntervalo', 'Nivel', 'EntonacionIntervaloNivel2', 'Nivel 2', 'No Aplica', 2)
			,('EntonacionIntervalo', 'Nivel', 'EntonacionIntervaloNivel3', 'Nivel 3', 'No Aplica', 3)
			,('EntonacionIntervalo', 'Nivel', 'EntonacionIntervaloNivel4', 'Nivel 4', 'No Aplica', 4)
			,('EntonacionIntervalo', 'Nivel', 'EntonacionIntervaloNivel5', 'Nivel 5', 'No Aplica', 5)
			,('EntonacionIntervalo', 'Nivel', 'EntonacionIntervaloNivel6', 'Nivel 6', 'No Aplica', 6)
			,('EntonacionIntervalo', 'NivelIndividual', 'EntonacionIntervaloNivel2Individual', 'Solo el nivel 2', 'No Aplica', 7)
			,('EntonacionIntervalo', 'NivelIndividual', 'EntonacionIntervaloNivel3Individual', 'Solo el nivel 3', 'No Aplica', 8)
			,('EntonacionIntervalo', 'NivelIndividual', 'EntonacionIntervaloNivel4Individual', 'Solo el nivel 4', 'No Aplica', 9)
			,('EntonacionIntervalo', 'NivelIndividual', 'EntonacionIntervaloNivel5Individual', 'Solo el nivel 5', 'No Aplica', 10)
			,('EntonacionIntervalo', 'NivelIndividual', 'EntonacionIntervaloNivel6Individual', 'Solo el nivel 6', 'No Aplica', 11)
			,('EntonacionNota', 'Nivel', 'EntonacionNotaNivel1', 'Nivel 1', 'No Aplica', 1)
			,('EntonacionNota', 'Nivel', 'EntonacionNotaNivel2', 'Nivel 2', 'No Aplica', 2)
			,('EntonacionNota', 'Nivel', 'EntonacionNotaNivel3', 'Nivel 3', 'No Aplica', 3)
			,('EntonacionNota', 'Nivel', 'EntonacionNotaNivel4', 'Nivel 4', 'No Aplica', 4)
			,('EntonacionNota', 'Nivel', 'EntonacionNotaNivel5', 'Nivel 5', 'No Aplica', 5)
	) AS D ("CodigoActividadGrupo", "CodigoActividadTipo", "Codigo", "Nombre", "Descripcion", "Orden")
INNER JOIN catalogo."T_ActividadGrupo" AG ON AG."Codigo" = D."CodigoActividadGrupo"
INNER JOIN catalogo."T_ActividadTipo" AT ON AT."Codigo" = D."CodigoActividadTipo"
ON CONFLICT ("Codigo") DO NOTHING;
