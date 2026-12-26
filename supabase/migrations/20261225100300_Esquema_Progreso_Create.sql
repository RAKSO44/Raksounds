/*
	Objeto: progreso
	Tipo de Cambio: CREATE SCHEMA
	Autor: Oscar Alonso Cruzalegui Castillo
	Fecha: 2026-12-25
	Descripcion: Lo que practica cada usuario: actividades, respuestas y experiencia. Privado: no se expone en la API.

	Rollback:
	DROP SCHEMA progreso;
*/
CREATE SCHEMA IF NOT EXISTS progreso;

GRANT USAGE ON SCHEMA progreso TO authenticated;

COMMENT ON SCHEMA progreso IS 'Lo que practica cada usuario: actividades, respuestas y experiencia. Privado: no se expone en la API.';
