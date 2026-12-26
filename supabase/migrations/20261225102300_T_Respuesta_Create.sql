/*
	Objeto: progreso."T_Respuesta"
	Tipo de Cambio: CREATE TABLE
	Autor: Oscar Alonso Cruzalegui Castillo
	Fecha: 2026-12-25
	Descripcion: Cada respuesta dada a un ejercicio, reintentos incluidos. No se modifica: su auditoria es la de la actividad.

	Rollback:
	DROP TABLE progreso."T_Respuesta";
*/
CREATE TABLE IF NOT EXISTS progreso."T_Respuesta"
(
	"Id" BIGINT GENERATED ALWAYS AS IDENTITY
	,"IdActividadRealizada" BIGINT NOT NULL
	,"IdEjercicioTipo" INTEGER NOT NULL
	,"Posicion" INTEGER NOT NULL
	,"NumeroIntento" INTEGER NOT NULL
	,"IdRespuestaResultado" INTEGER NOT NULL
	,"DuracionMs" INTEGER NOT NULL
	,"TotalRepeticion" INTEGER NOT NULL
	,CONSTRAINT "PK_T_Respuesta" PRIMARY KEY ("Id")
	,CONSTRAINT "FK_T_Respuesta_ActividadRealizada_IdActividadRealizada" FOREIGN KEY ("IdActividadRealizada") REFERENCES progreso."T_ActividadRealizada" ("Id") ON DELETE CASCADE
	,CONSTRAINT "FK_T_Respuesta_EjercicioTipo_IdEjercicioTipo" FOREIGN KEY ("IdEjercicioTipo") REFERENCES catalogo."T_EjercicioTipo" ("Id")
	,CONSTRAINT "FK_T_Respuesta_RespuestaResultado_IdRespuestaResultado" FOREIGN KEY ("IdRespuestaResultado") REFERENCES catalogo."T_RespuestaResultado" ("Id")
	,CONSTRAINT "UQ_T_Respuesta_IdActividadRealizada_Posicion_NumeroIntento" UNIQUE ("IdActividadRealizada", "Posicion", "NumeroIntento")
);

CREATE INDEX IF NOT EXISTS "IX_TRespuesta_IdEjercicioTipo" ON progreso."T_Respuesta" ("IdEjercicioTipo");

ALTER TABLE progreso."T_Respuesta" ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "POL_TRespuesta_Select" ON progreso."T_Respuesta";
CREATE POLICY "POL_TRespuesta_Select" ON progreso."T_Respuesta"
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
				AR."Id" = "T_Respuesta"."IdActividadRealizada"
				AND AR."IdUsuarioAuth" = (SELECT auth.uid())
		)
	);

DROP POLICY IF EXISTS "POL_TRespuesta_Insert" ON progreso."T_Respuesta";
CREATE POLICY "POL_TRespuesta_Insert" ON progreso."T_Respuesta"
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
				AR."Id" = "T_Respuesta"."IdActividadRealizada"
				AND AR."IdUsuarioAuth" = (SELECT auth.uid())
		)
	);

REVOKE ALL ON progreso."T_Respuesta" FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT ON progreso."T_Respuesta" TO authenticated;

COMMENT ON TABLE progreso."T_Respuesta" IS 'Cada respuesta dada a un ejercicio, reintentos incluidos. No se modifica: su auditoria es la de la actividad.';
COMMENT ON COLUMN progreso."T_Respuesta"."Id" IS 'Identificador de la fila.';
COMMENT ON COLUMN progreso."T_Respuesta"."IdActividadRealizada" IS 'Actividad a la que pertenece (progreso.T_ActividadRealizada).';
COMMENT ON COLUMN progreso."T_Respuesta"."IdEjercicioTipo" IS 'Que se pedia (catalogo.T_EjercicioTipo).';
COMMENT ON COLUMN progreso."T_Respuesta"."Posicion" IS 'Lugar del ejercicio en la tanda, desde 1. En un repaso, el que tenia en el intento original.';
COMMENT ON COLUMN progreso."T_Respuesta"."NumeroIntento" IS '1 la primera respuesta al ejercicio; 2 en adelante, los reintentos.';
COMMENT ON COLUMN progreso."T_Respuesta"."IdRespuestaResultado" IS 'Como se califico (catalogo.T_RespuestaResultado).';
COMMENT ON COLUMN progreso."T_Respuesta"."DuracionMs" IS 'Desde que aparecio el ejercicio (o se pulso Reintentar) hasta responder, en milisegundos.';
COMMENT ON COLUMN progreso."T_Respuesta"."TotalRepeticion" IS 'Veces que se volvio a escuchar un sonido ya oido.';
