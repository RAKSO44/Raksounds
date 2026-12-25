/*
	Objeto: catalogo
	Tipo de Cambio: CREATE SCHEMA
	Autor: Oscar Alonso Cruzalegui Castillo
	Fecha: 2026-12-25
	Descripcion: Catalogos de la app: actividades, ejercicios, intervalos y demas listas fijas. Privado: no se expone en la API.

	Rollback:
	DROP SCHEMA catalogo;
*/
CREATE SCHEMA IF NOT EXISTS catalogo;

GRANT USAGE ON SCHEMA catalogo TO authenticated;

COMMENT ON SCHEMA catalogo IS 'Catalogos de la app: actividades, ejercicios, intervalos y demas listas fijas. Privado: no se expone en la API.';
