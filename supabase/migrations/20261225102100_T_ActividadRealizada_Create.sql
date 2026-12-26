/*
	Objeto: progreso."T_ActividadRealizada"
	Tipo de Cambio: CREATE TABLE
	Autor: Oscar Alonso Cruzalegui Castillo
	Fecha: 2026-12-25
	Descripcion: Cada vez que se empezo una teoria, leccion o ronda y se termino o se abandono. No se modifica.

	Rollback:
	DROP TABLE progreso."T_ActividadRealizada";
*/
CREATE TABLE IF NOT EXISTS progreso."T_ActividadRealizada"
(
	"Id" BIGINT GENERATED ALWAYS AS IDENTITY
	,"IdUsuarioAuth" UUID NOT NULL
	,"IdentificadorLocal" UUID NOT NULL
	,"IdSesion" BIGINT NOT NULL
	,"IdActividad" INTEGER NOT NULL
	,"IdActividadEstado" INTEGER NOT NULL
	,"EsReintento" BOOLEAN NOT NULL
	,"TotalEjercicio" INTEGER NOT NULL
	,"Semilla" BIGINT NOT NULL
	,"DuracionMs" INTEGER NOT NULL
	,"FechaInicio" TIMESTAMPTZ NOT NULL
	,"FechaFin" TIMESTAMPTZ NOT NULL
	,"Estado" BOOLEAN NOT NULL
	,"UsuarioCreacion" VARCHAR(50) NOT NULL
	,"UsuarioModificacion" VARCHAR(50) NOT NULL
	,"FechaCreacion" TIMESTAMPTZ NOT NULL
	,"FechaModificacion" TIMESTAMPTZ NOT NULL
	,CONSTRAINT "PK_T_ActividadRealizada" PRIMARY KEY ("Id")
	,CONSTRAINT "FK_T_ActividadRealizada_AuthUsers_IdUsuarioAuth" FOREIGN KEY ("IdUsuarioAuth") REFERENCES auth.users (id) ON DELETE CASCADE
	,CONSTRAINT "FK_T_ActividadRealizada_Sesion_IdSesion" FOREIGN KEY ("IdSesion") REFERENCES uso."T_Sesion" ("Id") ON DELETE CASCADE
	,CONSTRAINT "FK_T_ActividadRealizada_Actividad_IdActividad" FOREIGN KEY ("IdActividad") REFERENCES catalogo."T_Actividad" ("Id")
	,CONSTRAINT "FK_T_ActividadRealizada_ActividadEstado_IdActividadEstado" FOREIGN KEY ("IdActividadEstado") REFERENCES catalogo."T_ActividadEstado" ("Id")
	,CONSTRAINT "UQ_T_ActividadRealizada_IdUsuarioAuth_IdentificadorLocal" UNIQUE ("IdUsuarioAuth", "IdentificadorLocal")
);

CREATE INDEX IF NOT EXISTS "IX_TActividadRealizada_IdSesion" ON progreso."T_ActividadRealizada" ("IdSesion");
CREATE INDEX IF NOT EXISTS "IX_TActividadRealizada_IdActividad" ON progreso."T_ActividadRealizada" ("IdActividad");

ALTER TABLE progreso."T_ActividadRealizada" ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "POL_TActividadRealizada_Select" ON progreso."T_ActividadRealizada";
CREATE POLICY "POL_TActividadRealizada_Select" ON progreso."T_ActividadRealizada"
	FOR SELECT
	TO authenticated
	USING ("IdUsuarioAuth" = (SELECT auth.uid()));

DROP POLICY IF EXISTS "POL_TActividadRealizada_Insert" ON progreso."T_ActividadRealizada";
CREATE POLICY "POL_TActividadRealizada_Insert" ON progreso."T_ActividadRealizada"
	FOR INSERT
	TO authenticated
	WITH CHECK (
		"IdUsuarioAuth" = (SELECT auth.uid())
		AND EXISTS
		(
			SELECT
				1
			FROM
				uso."T_Sesion" S
			WHERE
				S."Id" = "T_ActividadRealizada"."IdSesion"
				AND S."IdUsuarioAuth" = (SELECT auth.uid())
		)
	);

REVOKE ALL ON progreso."T_ActividadRealizada" FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT ON progreso."T_ActividadRealizada" TO authenticated;

COMMENT ON TABLE progreso."T_ActividadRealizada" IS 'Cada vez que se empezo una teoria, leccion o ronda y se termino o se abandono. No se modifica.';
COMMENT ON COLUMN progreso."T_ActividadRealizada"."Id" IS 'Identificador de la fila.';
COMMENT ON COLUMN progreso."T_ActividadRealizada"."IdUsuarioAuth" IS 'Usuario dueno de la fila (auth.users.id). Columna de RLS.';
COMMENT ON COLUMN progreso."T_ActividadRealizada"."IdentificadorLocal" IS 'UUID creado en el dispositivo sin internet: reenviar la fila no la duplica.';
COMMENT ON COLUMN progreso."T_ActividadRealizada"."IdSesion" IS 'Sesion de uso en la que empezo (uso.T_Sesion): da la plataforma, la version y la zona horaria.';
COMMENT ON COLUMN progreso."T_ActividadRealizada"."IdActividad" IS 'Que se hizo (catalogo.T_Actividad).';
COMMENT ON COLUMN progreso."T_ActividadRealizada"."IdActividadEstado" IS 'Terminada o abandonada (catalogo.T_ActividadEstado).';
COMMENT ON COLUMN progreso."T_ActividadRealizada"."EsReintento" IS 'TRUE si es Repasar fallos: continua el intento anterior de la misma actividad.';
COMMENT ON COLUMN progreso."T_ActividadRealizada"."TotalEjercicio" IS 'Ejercicios que tenia la tanda, se llegara o no a todos. 0 en una teoria.';
COMMENT ON COLUMN progreso."T_ActividadRealizada"."Semilla" IS 'Numero del que salieron los ejercicios: con el se pueden volver a generar iguales. 0 en una teoria.';
COMMENT ON COLUMN progreso."T_ActividadRealizada"."DuracionMs" IS 'Tiempo activo en milisegundos, sin contar lo que la app estuvo en segundo plano.';
COMMENT ON COLUMN progreso."T_ActividadRealizada"."FechaInicio" IS 'Cuando se empezo (UTC).';
COMMENT ON COLUMN progreso."T_ActividadRealizada"."FechaFin" IS 'Cuando se termino o se abandono (UTC).';
COMMENT ON COLUMN progreso."T_ActividadRealizada"."Estado" IS 'Borrado logico: TRUE vigente, FALSE dado de baja.';
COMMENT ON COLUMN progreso."T_ActividadRealizada"."UsuarioCreacion" IS 'Quien creo la fila: auth.uid() desde la app, usuario del desarrollador en migraciones.';
COMMENT ON COLUMN progreso."T_ActividadRealizada"."UsuarioModificacion" IS 'Quien hizo la ultima modificacion.';
COMMENT ON COLUMN progreso."T_ActividadRealizada"."FechaCreacion" IS 'Fecha y hora en que se creo la fila en el servidor (UTC).';
COMMENT ON COLUMN progreso."T_ActividadRealizada"."FechaModificacion" IS 'Fecha y hora de la ultima modificacion (UTC).';
