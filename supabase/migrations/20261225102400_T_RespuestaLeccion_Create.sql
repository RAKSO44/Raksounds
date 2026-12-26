/*
	Objeto: progreso."T_RespuestaLeccion"
	Tipo de Cambio: CREATE TABLE
	Autor: Oscar Alonso Cruzalegui Castillo
	Fecha: 2026-12-25
	Descripcion: Detalle de una respuesta de la ruta: que se esperaba y que se respondio.

	Rollback:
	DROP TABLE progreso."T_RespuestaLeccion";
*/
CREATE TABLE IF NOT EXISTS progreso."T_RespuestaLeccion"
(
	"Id" BIGINT GENERATED ALWAYS AS IDENTITY
	,"IdRespuesta" BIGINT NOT NULL
	,"RespuestaEsperada" TEXT NOT NULL
	,"RespuestaDada" TEXT NOT NULL
	,CONSTRAINT "PK_T_RespuestaLeccion" PRIMARY KEY ("Id")
	,CONSTRAINT "FK_T_RespuestaLeccion_Respuesta_IdRespuesta" FOREIGN KEY ("IdRespuesta") REFERENCES progreso."T_Respuesta" ("Id") ON DELETE CASCADE
	,CONSTRAINT "UQ_T_RespuestaLeccion_IdRespuesta" UNIQUE ("IdRespuesta")
);

ALTER TABLE progreso."T_RespuestaLeccion" ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "POL_TRespuestaLeccion_Select" ON progreso."T_RespuestaLeccion";
CREATE POLICY "POL_TRespuestaLeccion_Select" ON progreso."T_RespuestaLeccion"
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
				R."Id" = "T_RespuestaLeccion"."IdRespuesta"
				AND AR."IdUsuarioAuth" = (SELECT auth.uid())
		)
	);

DROP POLICY IF EXISTS "POL_TRespuestaLeccion_Insert" ON progreso."T_RespuestaLeccion";
CREATE POLICY "POL_TRespuestaLeccion_Insert" ON progreso."T_RespuestaLeccion"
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
				R."Id" = "T_RespuestaLeccion"."IdRespuesta"
				AND AR."IdUsuarioAuth" = (SELECT auth.uid())
		)
	);

REVOKE ALL ON progreso."T_RespuestaLeccion" FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT ON progreso."T_RespuestaLeccion" TO authenticated;

COMMENT ON TABLE progreso."T_RespuestaLeccion" IS 'Detalle de una respuesta de la ruta: que se esperaba y que se respondio.';
COMMENT ON COLUMN progreso."T_RespuestaLeccion"."Id" IS 'Identificador de la fila.';
COMMENT ON COLUMN progreso."T_RespuestaLeccion"."IdRespuesta" IS 'Respuesta que detalla (progreso.T_Respuesta). Una fila por respuesta.';
COMMENT ON COLUMN progreso."T_RespuestaLeccion"."RespuestaEsperada" IS 'Respuesta correcta, con los codigos de la app separados por comas. No Aplica si hay muchas validas o se tocaba el pulso.';
COMMENT ON COLUMN progreso."T_RespuestaLeccion"."RespuestaDada" IS 'Lo que respondio el usuario, con el mismo formato.';
