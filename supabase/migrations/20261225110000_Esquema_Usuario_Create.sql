/*
	Objeto: usuario
	Tipo de Cambio: CREATE SCHEMA
	Autor: Oscar Alonso Cruzalegui Castillo
	Fecha: 2026-12-25
	Descripcion: Cuenta del usuario: perfil, instrumentos, politica aceptada e intentos de acceso. Correo y contrasena viven solo en Supabase Auth. Privado: no se expone en la API.

	Rollback:
	DROP SCHEMA usuario;
*/
CREATE SCHEMA IF NOT EXISTS usuario;

GRANT USAGE ON SCHEMA usuario TO authenticated, service_role;

COMMENT ON SCHEMA usuario IS 'Cuenta del usuario: perfil, instrumentos, politica aceptada e intentos de acceso. Correo y contrasena viven solo en Supabase Auth. Privado: no se expone en la API.';
