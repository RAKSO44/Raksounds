/*
	Objeto: uso
	Tipo de Cambio: CREATE SCHEMA
	Autor: Oscar Alonso Cruzalegui Castillo
	Fecha: 2026-12-25
	Descripcion: Uso de la app: cuando se abre, cuanto tiempo y que se estudia en la Libreria. Privado: no se expone en la API.

	Rollback:
	DROP SCHEMA uso;
*/
CREATE SCHEMA IF NOT EXISTS uso;

GRANT USAGE ON SCHEMA uso TO authenticated;

COMMENT ON SCHEMA uso IS 'Uso de la app: cuando se abre, cuanto tiempo y que se estudia en la Libreria. Privado: no se expone en la API.';
