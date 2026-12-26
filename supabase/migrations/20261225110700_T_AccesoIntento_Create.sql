/*
	Objeto: usuario."T_AccesoIntento"
	Tipo de Cambio: CREATE TABLE
	Autor: Oscar Alonso Cruzalegui Castillo
	Fecha: 2026-12-25
	Descripcion: Fallos seguidos al iniciar sesion y pausa resultante. Una fila por usuario; solo la usa la Edge Function.

	Rollback:
	DROP TABLE usuario."T_AccesoIntento";
*/
CREATE TABLE IF NOT EXISTS usuario."T_AccesoIntento"
(
	"Id" INTEGER GENERATED ALWAYS AS IDENTITY
	,"IdUsuarioAuth" UUID NOT NULL
	,"TotalFallo" INTEGER NOT NULL
	,"FechaFinPausa" TIMESTAMPTZ NOT NULL
	,"Estado" BOOLEAN NOT NULL
	,"UsuarioCreacion" VARCHAR(50) NOT NULL
	,"UsuarioModificacion" VARCHAR(50) NOT NULL
	,"FechaCreacion" TIMESTAMPTZ NOT NULL
	,"FechaModificacion" TIMESTAMPTZ NOT NULL
	,CONSTRAINT "PK_T_AccesoIntento" PRIMARY KEY ("Id")
	,CONSTRAINT "FK_T_AccesoIntento_AuthUsers_IdUsuarioAuth" FOREIGN KEY ("IdUsuarioAuth") REFERENCES auth.users (id) ON DELETE CASCADE
	,CONSTRAINT "UQ_T_AccesoIntento_IdUsuarioAuth" UNIQUE ("IdUsuarioAuth")
);

/* RLS sin politicas a proposito: ningun usuario puede ver ni cambiar su contador. */
ALTER TABLE usuario."T_AccesoIntento" ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON usuario."T_AccesoIntento" FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT, UPDATE ON usuario."T_AccesoIntento" TO service_role;

COMMENT ON TABLE usuario."T_AccesoIntento" IS 'Fallos seguidos al iniciar sesion y pausa resultante. Una fila por usuario; solo la usa la Edge Function.';
COMMENT ON COLUMN usuario."T_AccesoIntento"."Id" IS 'Identificador de la fila.';
COMMENT ON COLUMN usuario."T_AccesoIntento"."IdUsuarioAuth" IS 'Usuario al que se intento entrar (auth.users.id).';
COMMENT ON COLUMN usuario."T_AccesoIntento"."TotalFallo" IS 'Fallos seguidos desde el ultimo acceso correcto o la ultima recuperacion de contrasena.';
COMMENT ON COLUMN usuario."T_AccesoIntento"."FechaFinPausa" IS 'Hasta cuando no se admiten intentos (UTC). Si ya paso, no hay pausa.';
COMMENT ON COLUMN usuario."T_AccesoIntento"."Estado" IS 'Borrado logico: TRUE vigente, FALSE dado de baja.';
COMMENT ON COLUMN usuario."T_AccesoIntento"."UsuarioCreacion" IS 'Quien creo la fila: el usuario desde la app, el desarrollador en migraciones.';
COMMENT ON COLUMN usuario."T_AccesoIntento"."UsuarioModificacion" IS 'Quien hizo la ultima modificacion.';
COMMENT ON COLUMN usuario."T_AccesoIntento"."FechaCreacion" IS 'Fecha y hora en que se creo la fila en el servidor (UTC).';
COMMENT ON COLUMN usuario."T_AccesoIntento"."FechaModificacion" IS 'Fecha y hora de la ultima modificacion (UTC).';
