/*
	Objeto: progreso."T_RespuestaEntonacionIntervalo"
	Tipo de Cambio: CREATE TABLE
	Autor: Oscar Alonso Cruzalegui Castillo
	Fecha: 2026-12-25
	Descripcion: Detalle de una respuesta de entonacion de intervalos.

	Rollback:
	DROP TABLE progreso."T_RespuestaEntonacionIntervalo";
*/
CREATE TABLE IF NOT EXISTS progreso."T_RespuestaEntonacionIntervalo"
(
	"Id" BIGINT GENERATED ALWAYS AS IDENTITY
	,"IdRespuesta" BIGINT NOT NULL
	,"IdIntervalo" INTEGER NOT NULL
	,"DesviacionCent" INTEGER NOT NULL
	,CONSTRAINT "PK_T_RespuestaEntonacionIntervalo" PRIMARY KEY ("Id")
	,CONSTRAINT "FK_T_RespuestaEntonacionIntervalo_Respuesta_IdRespuesta" FOREIGN KEY ("IdRespuesta") REFERENCES progreso."T_Respuesta" ("Id") ON DELETE CASCADE
	,CONSTRAINT "FK_T_RespuestaEntonacionIntervalo_Intervalo_IdIntervalo" FOREIGN KEY ("IdIntervalo") REFERENCES catalogo."T_Intervalo" ("Id")
	,CONSTRAINT "UQ_T_RespuestaEntonacionIntervalo_IdRespuesta" UNIQUE ("IdRespuesta")
);

CREATE INDEX IF NOT EXISTS "IX_TRespuestaEntonacionIntervalo_IdIntervalo" ON progreso."T_RespuestaEntonacionIntervalo" ("IdIntervalo");

ALTER TABLE progreso."T_RespuestaEntonacionIntervalo" ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "POL_TRespuestaEntonacionIntervalo_Select" ON progreso."T_RespuestaEntonacionIntervalo";
CREATE POLICY "POL_TRespuestaEntonacionIntervalo_Select" ON progreso."T_RespuestaEntonacionIntervalo"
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
				R."Id" = "T_RespuestaEntonacionIntervalo"."IdRespuesta"
				AND AR."IdUsuarioAuth" = (SELECT auth.uid())
		)
	);

DROP POLICY IF EXISTS "POL_TRespuestaEntonacionIntervalo_Insert" ON progreso."T_RespuestaEntonacionIntervalo";
CREATE POLICY "POL_TRespuestaEntonacionIntervalo_Insert" ON progreso."T_RespuestaEntonacionIntervalo"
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
				R."Id" = "T_RespuestaEntonacionIntervalo"."IdRespuesta"
				AND AR."IdUsuarioAuth" = (SELECT auth.uid())
		)
	);

REVOKE ALL ON progreso."T_RespuestaEntonacionIntervalo" FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT ON progreso."T_RespuestaEntonacionIntervalo" TO authenticated;

COMMENT ON TABLE progreso."T_RespuestaEntonacionIntervalo" IS 'Detalle de una respuesta de entonacion de intervalos.';
COMMENT ON COLUMN progreso."T_RespuestaEntonacionIntervalo"."Id" IS 'Identificador de la fila.';
COMMENT ON COLUMN progreso."T_RespuestaEntonacionIntervalo"."IdRespuesta" IS 'Respuesta que detalla (progreso.T_Respuesta). Una fila por respuesta.';
COMMENT ON COLUMN progreso."T_RespuestaEntonacionIntervalo"."IdIntervalo" IS 'Intervalo que habia que cantar (catalogo.T_Intervalo).';
COMMENT ON COLUMN progreso."T_RespuestaEntonacionIntervalo"."DesviacionCent" IS 'Cuanto se desvio la voz de la nota pedida, en cents: negativo mas grave, positivo mas agudo.';
