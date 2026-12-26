/*
	Objeto: progreso."T_RespuestaEntonacionAcorde"
	Tipo de Cambio: CREATE TABLE
	Autor: Oscar Alonso Cruzalegui Castillo
	Fecha: 2026-12-25
	Descripcion: Detalle de una respuesta de entonacion de notas: que sonaba y que nota habia que cantar.

	Rollback:
	DROP TABLE progreso."T_RespuestaEntonacionAcorde";
*/
CREATE TABLE IF NOT EXISTS progreso."T_RespuestaEntonacionAcorde"
(
	"Id" BIGINT GENERATED ALWAYS AS IDENTITY
	,"IdRespuesta" BIGINT NOT NULL
	,"IdAcordeTipo" INTEGER NOT NULL
	,"IdAcordeFuncion" INTEGER NOT NULL
	,"Inversion" INTEGER NOT NULL
	,"DesviacionCent" INTEGER NOT NULL
	,CONSTRAINT "PK_T_RespuestaEntonacionAcorde" PRIMARY KEY ("Id")
	,CONSTRAINT "FK_T_RespuestaEntonacionAcorde_Respuesta_IdRespuesta" FOREIGN KEY ("IdRespuesta") REFERENCES progreso."T_Respuesta" ("Id") ON DELETE CASCADE
	,CONSTRAINT "FK_T_RespuestaEntonacionAcorde_AcordeTipo_IdAcordeTipo" FOREIGN KEY ("IdAcordeTipo") REFERENCES catalogo."T_AcordeTipo" ("Id")
	,CONSTRAINT "FK_T_RespuestaEntonacionAcorde_AcordeFuncion_IdAcordeFuncion" FOREIGN KEY ("IdAcordeFuncion") REFERENCES catalogo."T_AcordeFuncion" ("Id")
	,CONSTRAINT "UQ_T_RespuestaEntonacionAcorde_IdRespuesta" UNIQUE ("IdRespuesta")
);

CREATE INDEX IF NOT EXISTS "IX_TRespuestaEntonacionAcorde_IdAcordeTipo" ON progreso."T_RespuestaEntonacionAcorde" ("IdAcordeTipo");
CREATE INDEX IF NOT EXISTS "IX_TRespuestaEntonacionAcorde_IdAcordeFuncion" ON progreso."T_RespuestaEntonacionAcorde" ("IdAcordeFuncion");

ALTER TABLE progreso."T_RespuestaEntonacionAcorde" ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "POL_TRespuestaEntonacionAcorde_Select" ON progreso."T_RespuestaEntonacionAcorde";
CREATE POLICY "POL_TRespuestaEntonacionAcorde_Select" ON progreso."T_RespuestaEntonacionAcorde"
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
				R."Id" = "T_RespuestaEntonacionAcorde"."IdRespuesta"
				AND AR."IdUsuarioAuth" = (SELECT auth.uid())
		)
	);

DROP POLICY IF EXISTS "POL_TRespuestaEntonacionAcorde_Insert" ON progreso."T_RespuestaEntonacionAcorde";
CREATE POLICY "POL_TRespuestaEntonacionAcorde_Insert" ON progreso."T_RespuestaEntonacionAcorde"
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
				R."Id" = "T_RespuestaEntonacionAcorde"."IdRespuesta"
				AND AR."IdUsuarioAuth" = (SELECT auth.uid())
		)
	);

REVOKE ALL ON progreso."T_RespuestaEntonacionAcorde" FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT ON progreso."T_RespuestaEntonacionAcorde" TO authenticated;

COMMENT ON TABLE progreso."T_RespuestaEntonacionAcorde" IS 'Detalle de una respuesta de entonacion de notas: que sonaba y que nota habia que cantar.';
COMMENT ON COLUMN progreso."T_RespuestaEntonacionAcorde"."Id" IS 'Identificador de la fila.';
COMMENT ON COLUMN progreso."T_RespuestaEntonacionAcorde"."IdRespuesta" IS 'Respuesta que detalla (progreso.T_Respuesta). Una fila por respuesta.';
COMMENT ON COLUMN progreso."T_RespuestaEntonacionAcorde"."IdAcordeTipo" IS 'Lo que sonaba (catalogo.T_AcordeTipo).';
COMMENT ON COLUMN progreso."T_RespuestaEntonacionAcorde"."IdAcordeFuncion" IS 'Papel de la nota pedida (catalogo.T_AcordeFuncion).';
COMMENT ON COLUMN progreso."T_RespuestaEntonacionAcorde"."Inversion" IS '0 estado fundamental, 1 primera inversion, etc.';
COMMENT ON COLUMN progreso."T_RespuestaEntonacionAcorde"."DesviacionCent" IS 'Cuanto se desvio la voz de la nota pedida, en cents: negativo mas grave, positivo mas agudo.';
