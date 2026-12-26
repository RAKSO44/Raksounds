/*
	Objeto: api
	Tipo de Cambio: CREATE SCHEMA
	Autor: Oscar Alonso Cruzalegui Castillo
	Fecha: 2026-12-25
	Descripcion: API de Raksound: funciones que se llaman con supabase.rpc(). Es el unico esquema expuesto y no contiene tablas.

	Rollback:
	DROP SCHEMA api;
*/
CREATE SCHEMA IF NOT EXISTS api;

GRANT USAGE ON SCHEMA api TO authenticated;

COMMENT ON SCHEMA api IS 'API de Raksound: funciones que se llaman con supabase.rpc(). Es el unico esquema expuesto y no contiene tablas.';
