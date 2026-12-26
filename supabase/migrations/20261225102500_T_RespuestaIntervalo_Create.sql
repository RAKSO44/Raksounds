/*
	Objeto: progreso."T_RespuestaIntervalo"
	Tipo de Cambio: CREATE TABLE
	Autor: Oscar Alonso Cruzalegui Castillo
	Fecha: 2026-12-25
	Descripcion: Detalle de una respuesta de identificacion: que intervalo era y cual se eligio.

	Rollback:
	DROP TABLE progreso."T_RespuestaIntervalo";
*/
CREATE TABLE IF NOT EXISTS progreso."T_RespuestaIntervalo"
(
	"Id" BIGINT GENERATED ALWAYS AS IDENTITY
	,"IdRespuesta" BIGINT NOT NULL
	,"IdIntervalo_Correcto" INTEGER NOT NULL
	,"IdIntervalo_Elegido" INTEGER NOT NULL
	,CONSTRAINT "PK_T_RespuestaIntervalo" PRIMARY KEY ("Id")
	,CONSTRAINT "FK_T_RespuestaIntervalo_Respuesta_IdRespuesta" FOREIGN KEY ("IdRespuesta") REFERENCES progreso."T_Respuesta" ("Id") ON DELETE CASCADE
	,CONSTRAINT "FK_T_RespuestaIntervalo_Intervalo_IdIntervalo_Correcto" FOREIGN KEY ("IdIntervalo_Correcto") REFERENCES catalogo."T_Intervalo" ("Id")
	,CONSTRAINT "FK_T_RespuestaIntervalo_Intervalo_IdIntervalo_Elegido" FOREIGN KEY ("IdIntervalo_Elegido") REFERENCES catalogo."T_Intervalo" ("Id")
	,CONSTRAINT "UQ_T_RespuestaIntervalo_IdRespuesta" UNIQUE ("IdRespuesta")
);

CREATE INDEX IF NOT EXISTS "IX_TRespuestaIntervalo_IdIntervalo_Correcto" ON progreso."T_RespuestaIntervalo" ("IdIntervalo_Correcto");
CREATE INDEX IF NOT EXISTS "IX_TRespuestaIntervalo_IdIntervalo_Elegido" ON progreso."T_RespuestaIntervalo" ("IdIntervalo_Elegido");

ALTER TABLE progreso."T_RespuestaIntervalo" ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "POL_TRespuestaIntervalo_Select" ON progreso."T_RespuestaIntervalo";
CREATE POLICY "POL_TRespuestaIntervalo_Select" ON progreso."T_RespuestaIntervalo"
	FOR SELECT
	TO authenticated
	USING (
		EXISTS
		(
			SELECT
				1
			FROM
				progreso."T_Respuesta" R
			INNER JOIN progreso."T_ActividadRealizada" AR ON AR."Id" = R."IdActividadRealizada"
			WHERE
				R."Id" = "T_RespuestaIntervalo"."IdRespuesta"
				AND AR."IdUsuarioAuth" = (SELECT auth.uid())
		)
	);

DROP POLICY IF EXISTS "POL_TRespuestaIntervalo_Insert" ON progreso."T_RespuestaIntervalo";
CREATE POLICY "POL_TRespuestaIntervalo_Insert" ON progreso."T_RespuestaIntervalo"
	FOR INSERT
	TO authenticated
	WITH CHECK (
		EXISTS
		(
			SELECT
				1
			FROM
				progreso."T_Respuesta" R
			INNER JOIN progreso."T_ActividadRealizada" AR ON AR."Id" = R."IdActividadRealizada"
			WHERE
				R."Id" = "T_RespuestaIntervalo"."IdRespuesta"
				AND AR."IdUsuarioAuth" = (SELECT auth.uid())
		)
	);

REVOKE ALL ON progreso."T_RespuestaIntervalo" FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT ON progreso."T_RespuestaIntervalo" TO authenticated;

COMMENT ON TABLE progreso."T_RespuestaIntervalo" IS 'Detalle de una respuesta de identificacion: que intervalo era y cual se eligio.';
COMMENT ON COLUMN progreso."T_RespuestaIntervalo"."Id" IS 'Identificador de la fila.';
COMMENT ON COLUMN progreso."T_RespuestaIntervalo"."IdRespuesta" IS 'Respuesta que detalla (progreso.T_Respuesta). Una fila por respuesta.';
COMMENT ON COLUMN progreso."T_RespuestaIntervalo"."IdIntervalo_Correcto" IS 'Intervalo correcto (catalogo.T_Intervalo).';
COMMENT ON COLUMN progreso."T_RespuestaIntervalo"."IdIntervalo_Elegido" IS 'Intervalo que eligio el usuario (catalogo.T_Intervalo).';
