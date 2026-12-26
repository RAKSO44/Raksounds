/*
	Objeto: Funciones de uso."T_EscalaPracticada"
	Tipo de Cambio: CREATE FUNCTION
	Autor: Oscar Alonso Cruzalegui Castillo
	Fecha: 2026-12-25
	Descripcion: Escritura de lo tocado en la Libreria.

	Rollback:
	DROP FUNCTION api."SP_TEscalaPracticada_Insertar"(UUID[], BIGINT[], INTEGER[], INTEGER[], INTEGER[], INTEGER[], TIMESTAMPTZ[]);
*/

-- =============================================
-- Author: Oscar Alonso Cruzalegui Castillo
-- Fecha Creacion: 2026-12-25
-- Descripcion: Registra filas de T_EscalaPracticada del usuario autenticado, un elemento por fila en cada arreglo. Las ya enviadas se omiten.
-- Parametros entrada: p_IdentificadorLocal: uUID creado en el dispositivo sin internet, p_IdSesion: sesion de uso, p_IdEscalaTipo: escala o arpegio, p_IdNota: nota base, p_TotalNotaTocada: notas que sonaron, p_DuracionMs: tiempo activo en ms, p_FechaInicio: cuando sono la primera nota
-- Excepciones: Ninguna
-- Retorna: IdEscalaPracticada, IdentificadorLocal
-- Version: 1.0.0
-- Ejemplo Validacion: SELECT * FROM api."SP_TEscalaPracticada_Insertar"('{}', '{}', '{}', '{}', '{}', '{}', '{}');
-- =============================================

CREATE OR REPLACE FUNCTION api."SP_TEscalaPracticada_Insertar"
(
	"p_IdentificadorLocal" UUID[]
	,"p_IdSesion" BIGINT[]
	,"p_IdEscalaTipo" INTEGER[]
	,"p_IdNota" INTEGER[]
	,"p_TotalNotaTocada" INTEGER[]
	,"p_DuracionMs" INTEGER[]
	,"p_FechaInicio" TIMESTAMPTZ[]
)
RETURNS TABLE
(
	"IdEscalaPracticada" BIGINT
	,"IdentificadorLocal" UUID
)
LANGUAGE sql
VOLATILE
SECURITY INVOKER
SET search_path = ''
AS $$
	INSERT INTO uso."T_EscalaPracticada"
	(
		"IdUsuarioAuth"
		,"IdentificadorLocal"
		,"IdSesion"
		,"IdEscalaTipo"
		,"IdNota"
		,"TotalNotaTocada"
		,"DuracionMs"
		,"FechaInicio"
		,"Estado"
		,"UsuarioCreacion"
		,"UsuarioModificacion"
		,"FechaCreacion"
		,"FechaModificacion"
	)
	SELECT
		(SELECT auth.uid())
		,D."IdentificadorLocal"
		,D."IdSesion"
		,D."IdEscalaTipo"
		,D."IdNota"
		,D."TotalNotaTocada"
		,D."DuracionMs"
		,D."FechaInicio"
		,TRUE
		,(SELECT auth.uid())::TEXT
		,(SELECT auth.uid())::TEXT
		,NOW()
		,NOW()
	FROM
		UNNEST
		(
			"p_IdentificadorLocal"
			,"p_IdSesion"
			,"p_IdEscalaTipo"
			,"p_IdNota"
			,"p_TotalNotaTocada"
			,"p_DuracionMs"
			,"p_FechaInicio"
		) AS D
		(
			"IdentificadorLocal"
			,"IdSesion"
			,"IdEscalaTipo"
			,"IdNota"
			,"TotalNotaTocada"
			,"DuracionMs"
			,"FechaInicio"
		)
	ON CONFLICT ("IdUsuarioAuth", "IdentificadorLocal") DO NOTHING
	RETURNING
		"Id" AS "IdEscalaPracticada"
		,"IdentificadorLocal";
$$;

REVOKE EXECUTE ON FUNCTION api."SP_TEscalaPracticada_Insertar"(UUID[], BIGINT[], INTEGER[], INTEGER[], INTEGER[], INTEGER[], TIMESTAMPTZ[]) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION api."SP_TEscalaPracticada_Insertar"(UUID[], BIGINT[], INTEGER[], INTEGER[], INTEGER[], INTEGER[], TIMESTAMPTZ[]) TO authenticated;
COMMENT ON FUNCTION api."SP_TEscalaPracticada_Insertar"(UUID[], BIGINT[], INTEGER[], INTEGER[], INTEGER[], INTEGER[], TIMESTAMPTZ[]) IS 'Registra filas de T_EscalaPracticada del usuario autenticado, un elemento por fila en cada arreglo. Las ya enviadas se omiten.';
