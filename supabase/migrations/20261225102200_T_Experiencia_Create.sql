/*
	Objeto: progreso."T_Experiencia"
	Tipo de Cambio: CREATE TABLE
	Autor: Oscar Alonso Cruzalegui Castillo
	Fecha: 2026-12-25
	Descripcion: Puntos ganados en una actividad por un concepto. El total es la suma. Los puntos se guardan porque cambiar la regla no debe alterar lo ya ganado.

	Rollback:
	DROP TABLE progreso."T_Experiencia";
*/
CREATE TABLE IF NOT EXISTS progreso."T_Experiencia"
(
	"Id" BIGINT GENERATED ALWAYS AS IDENTITY
	,"IdActividadRealizada" BIGINT NOT NULL
	,"IdExperienciaConcepto" INTEGER NOT NULL
	,"Puntos" INTEGER NOT NULL
	,"Estado" BOOLEAN NOT NULL
	,"UsuarioCreacion" VARCHAR(50) NOT NULL
	,"UsuarioModificacion" VARCHAR(50) NOT NULL
	,"FechaCreacion" TIMESTAMPTZ NOT NULL
	,"FechaModificacion" TIMESTAMPTZ NOT NULL
	,CONSTRAINT "PK_T_Experiencia" PRIMARY KEY ("Id")
	,CONSTRAINT "FK_T_Experiencia_ActividadRealizada_IdActividadRealizada" FOREIGN KEY ("IdActividadRealizada") REFERENCES progreso."T_ActividadRealizada" ("Id") ON DELETE CASCADE
	,CONSTRAINT "FK_T_Experiencia_ExperienciaConcepto_IdExperienciaConcepto" FOREIGN KEY ("IdExperienciaConcepto") REFERENCES catalogo."T_ExperienciaConcepto" ("Id")
	,CONSTRAINT "UQ_T_Experiencia_IdActividadRealizada_IdExperienciaConcepto" UNIQUE ("IdActividadRealizada", "IdExperienciaConcepto")
);

CREATE INDEX IF NOT EXISTS "IX_TExperiencia_IdExperienciaConcepto" ON progreso."T_Experiencia" ("IdExperienciaConcepto");

ALTER TABLE progreso."T_Experiencia" ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "POL_TExperiencia_Select" ON progreso."T_Experiencia";
CREATE POLICY "POL_TExperiencia_Select" ON progreso."T_Experiencia"
	FOR SELECT
	TO authenticated
	USING (
		EXISTS
		(
			SELECT
				1
			FROM
				progreso."T_ActividadRealizada" AR
			WHERE
				AR."Id" = "T_Experiencia"."IdActividadRealizada"
				AND AR."IdUsuarioAuth" = (SELECT auth.uid())
		)
	);

DROP POLICY IF EXISTS "POL_TExperiencia_Insert" ON progreso."T_Experiencia";
CREATE POLICY "POL_TExperiencia_Insert" ON progreso."T_Experiencia"
	FOR INSERT
	TO authenticated
	WITH CHECK (
		EXISTS
		(
			SELECT
				1
			FROM
				progreso."T_ActividadRealizada" AR
			WHERE
				AR."Id" = "T_Experiencia"."IdActividadRealizada"
				AND AR."IdUsuarioAuth" = (SELECT auth.uid())
		)
	);

REVOKE ALL ON progreso."T_Experiencia" FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT ON progreso."T_Experiencia" TO authenticated;

COMMENT ON TABLE progreso."T_Experiencia" IS 'Puntos ganados en una actividad por un concepto. El total es la suma. Los puntos se guardan porque cambiar la regla no debe alterar lo ya ganado.';
COMMENT ON COLUMN progreso."T_Experiencia"."Id" IS 'Identificador de la fila.';
COMMENT ON COLUMN progreso."T_Experiencia"."IdActividadRealizada" IS 'Actividad a la que pertenece (progreso.T_ActividadRealizada).';
COMMENT ON COLUMN progreso."T_Experiencia"."IdExperienciaConcepto" IS 'Por que se ganaron (catalogo.T_ExperienciaConcepto).';
COMMENT ON COLUMN progreso."T_Experiencia"."Puntos" IS 'Puntos ganados.';
COMMENT ON COLUMN progreso."T_Experiencia"."Estado" IS 'Borrado logico: TRUE vigente, FALSE dado de baja.';
COMMENT ON COLUMN progreso."T_Experiencia"."UsuarioCreacion" IS 'Quien creo la fila: auth.uid() desde la app, usuario del desarrollador en migraciones.';
COMMENT ON COLUMN progreso."T_Experiencia"."UsuarioModificacion" IS 'Quien hizo la ultima modificacion.';
COMMENT ON COLUMN progreso."T_Experiencia"."FechaCreacion" IS 'Fecha y hora en que se creo la fila en el servidor (UTC).';
COMMENT ON COLUMN progreso."T_Experiencia"."FechaModificacion" IS 'Fecha y hora de la ultima modificacion (UTC).';
