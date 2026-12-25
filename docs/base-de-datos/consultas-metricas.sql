/*
	Una consulta por cada pregunta que la base tiene que poder responder. Son la prueba
	de que el modelo alcanza y el punto de partida de los SPs del panel: cada una pasa a
	ser una funcion de "api" cuando exista la pantalla que la use.

	- Corren con el usuario autenticado: la RLS limita las filas a las suyas.
	- "A la primera" = "NumeroIntento" = 1 y la actividad no es un repaso.
	- El dia y la hora son los del usuario: fecha UTC + zona horaria de la sesion.
*/

/* 1. Tiempo en la app por dia */
SELECT
	(S."FechaInicio" AT TIME ZONE S."ZonaHoraria")::DATE AS "Dia"
	,ROUND(SUM(EXTRACT(EPOCH FROM S."FechaFin" - S."FechaInicio")) / 60, 1) AS "Minutos"
	,COUNT(*) AS "VecesAbierta"
FROM
	uso."T_Sesion" S
GROUP BY
	1
ORDER BY
	1;

/* 2. Dias de la semana y horas en que mas se practica (1 = lunes) */
SELECT
	EXTRACT(ISODOW FROM AR."FechaInicio" AT TIME ZONE S."ZonaHoraria") AS "DiaSemana"
	,EXTRACT(HOUR FROM AR."FechaInicio" AT TIME ZONE S."ZonaHoraria") AS "Hora"
	,COUNT(*) AS "Actividades"
	,ROUND(SUM(AR."DuracionMs") / 60000.0, 1) AS "Minutos"
FROM
	progreso."T_ActividadRealizada" AR
INNER JOIN uso."T_Sesion" S ON S."Id" = AR."IdSesion"
GROUP BY
	1
	,2
ORDER BY
	"Minutos" DESC;

/* 3. Ejercicios que mas cuestan (al reves, los que menos): aciertos, tiempo y repeticiones */
SELECT
	ET."Nombre"
	,COUNT(*) AS "Respuestas"
	,ROUND(100.0 * COUNT(*) FILTER (WHERE RR."Codigo" = 'Correcto') / COUNT(*), 1) AS "PorcentajeAcierto"
	,ROUND(AVG(R."DuracionMs") / 1000.0, 1) AS "SegundosPorEjercicio"
	,ROUND(AVG(R."TotalRepeticion"), 1) AS "RepeticionesPorEjercicio"
FROM
	progreso."T_Respuesta" R
INNER JOIN progreso."T_ActividadRealizada" AR ON AR."Id" = R."IdActividadRealizada"
INNER JOIN catalogo."T_EjercicioTipo" ET ON ET."Id" = R."IdEjercicioTipo"
INNER JOIN catalogo."T_RespuestaResultado" RR ON RR."Id" = R."IdRespuestaResultado"
WHERE
	R."NumeroIntento" = 1
	AND AR."EsReintento" = FALSE
GROUP BY
	ET."Nombre"
ORDER BY
	"PorcentajeAcierto"
	,"SegundosPorEjercicio" DESC;

/* 4. Intervalos mas dificiles, de oido y cantando */
WITH "CTE_Intervalo" AS
(
	SELECT
		'Oido' AS "Destreza"
		,RI."IdIntervalo_Correcto" AS "IdIntervalo"
		,RI."IdRespuesta"
	FROM
		progreso."T_RespuestaIntervalo" RI
	UNION ALL
	SELECT
		'Canto' AS "Destreza"
		,REI."IdIntervalo"
		,REI."IdRespuesta"
	FROM
		progreso."T_RespuestaEntonacionIntervalo" REI
)
SELECT
	CI."Destreza"
	,I."Nombre"
	,COUNT(*) AS "Respuestas"
	,ROUND(100.0 * COUNT(*) FILTER (WHERE RR."Codigo" = 'Correcto') / COUNT(*), 1) AS "PorcentajeAcierto"
	,ROUND(AVG(R."DuracionMs") / 1000.0, 1) AS "SegundosPorEjercicio"
FROM
	"CTE_Intervalo" CI
INNER JOIN progreso."T_Respuesta" R ON R."Id" = CI."IdRespuesta"
INNER JOIN progreso."T_ActividadRealizada" AR ON AR."Id" = R."IdActividadRealizada"
INNER JOIN catalogo."T_Intervalo" I ON I."Id" = CI."IdIntervalo"
INNER JOIN catalogo."T_RespuestaResultado" RR ON RR."Id" = R."IdRespuestaResultado"
WHERE
	R."NumeroIntento" = 1
	AND AR."EsReintento" = FALSE
GROUP BY
	CI."Destreza"
	,I."Nombre"
ORDER BY
	"PorcentajeAcierto";

/* 5. Que intervalo se confunde con cual */
SELECT
	IC."Nombre" AS "Correcto"
	,IE."Nombre" AS "Elegido"
	,COUNT(*) AS "Veces"
FROM
	progreso."T_RespuestaIntervalo" RI
INNER JOIN catalogo."T_Intervalo" IC ON IC."Id" = RI."IdIntervalo_Correcto"
INNER JOIN catalogo."T_Intervalo" IE ON IE."Id" = RI."IdIntervalo_Elegido"
WHERE
	RI."IdIntervalo_Correcto" <> RI."IdIntervalo_Elegido"
GROUP BY
	IC."Nombre"
	,IE."Nombre"
ORDER BY
	"Veces" DESC;

/* 6. Lecciones y niveles que mas se repiten, y los que mas se abandonan */
SELECT
	AG."Nombre" AS "Grupo"
	,A."Nombre" AS "Actividad"
	,COUNT(*) FILTER (WHERE AE."Codigo" = 'Terminada') AS "Terminadas"
	,COUNT(*) FILTER (WHERE AE."Codigo" = 'Abandonada') AS "Abandonadas"
	,ROUND(AVG(AR."DuracionMs") / 60000.0, 1) AS "MinutosPorVez"
FROM
	progreso."T_ActividadRealizada" AR
INNER JOIN catalogo."T_Actividad" A ON A."Id" = AR."IdActividad"
INNER JOIN catalogo."T_ActividadGrupo" AG ON AG."Id" = A."IdActividadGrupo"
INNER JOIN catalogo."T_ActividadEstado" AE ON AE."Id" = AR."IdActividadEstado"
WHERE
	AR."EsReintento" = FALSE
GROUP BY
	AG."Nombre"
	,A."Nombre"
ORDER BY
	"Terminadas" DESC;

/* 7. Errores por leccion: en total, por intento y cuantos se corrigieron en el momento */
WITH "CTE_Ejercicio" AS
(
	SELECT
		R."IdActividadRealizada"
		,R."Posicion"
		,COUNT(*) FILTER (WHERE RR."Codigo" <> 'Correcto') AS "Errores"
		,BOOL_OR(RR."Codigo" = 'Correcto') AS "Resuelto"
	FROM
		progreso."T_Respuesta" R
	INNER JOIN catalogo."T_RespuestaResultado" RR ON RR."Id" = R."IdRespuestaResultado"
	GROUP BY
		R."IdActividadRealizada"
		,R."Posicion"
)
SELECT
	AG."Nombre" AS "Grupo"
	,A."Nombre" AS "Actividad"
	,SUM(CE."Errores") AS "Errores"
	,ROUND(SUM(CE."Errores") / COUNT(DISTINCT AR."Id"), 1) AS "ErroresPorVez"
	,COUNT(*) FILTER (WHERE CE."Errores" > 0 AND CE."Resuelto") AS "Corregidos"
FROM
	"CTE_Ejercicio" CE
INNER JOIN progreso."T_ActividadRealizada" AR ON AR."Id" = CE."IdActividadRealizada"
INNER JOIN catalogo."T_Actividad" A ON A."Id" = AR."IdActividad"
INNER JOIN catalogo."T_ActividadGrupo" AG ON AG."Id" = A."IdActividadGrupo"
GROUP BY
	AG."Nombre"
	,A."Nombre"
ORDER BY
	"Errores" DESC;

/* 8. Afinacion por semana: si mejora y si la voz tiende a quedarse baja o a subirse */
WITH "CTE_Entonacion" AS
(
	SELECT
		REI."IdRespuesta"
		,REI."DesviacionCent"
	FROM
		progreso."T_RespuestaEntonacionIntervalo" REI
	UNION ALL
	SELECT
		REA."IdRespuesta"
		,REA."DesviacionCent"
	FROM
		progreso."T_RespuestaEntonacionAcorde" REA
)
SELECT
	DATE_TRUNC('week', AR."FechaInicio" AT TIME ZONE S."ZonaHoraria")::DATE AS "Semana"
	,ROUND(AVG(ABS(CE."DesviacionCent")), 1) AS "DesviacionMedia"
	,ROUND(AVG(CE."DesviacionCent"), 1) AS "Tendencia"
FROM
	"CTE_Entonacion" CE
INNER JOIN progreso."T_Respuesta" R ON R."Id" = CE."IdRespuesta"
INNER JOIN progreso."T_ActividadRealizada" AR ON AR."Id" = R."IdActividadRealizada"
INNER JOIN uso."T_Sesion" S ON S."Id" = AR."IdSesion"
INNER JOIN catalogo."T_RespuestaResultado" RR ON RR."Id" = R."IdRespuestaResultado"
WHERE
	R."NumeroIntento" = 1
	AND RR."Codigo" <> 'Incorrecto'
GROUP BY
	1
ORDER BY
	1;

/* 9. En que ejercicio se abandona: el ultimo que se respondio */
SELECT
	AG."Nombre" AS "Grupo"
	,A."Nombre" AS "Actividad"
	,U."UltimaPosicion"
	,COUNT(*) AS "Veces"
FROM
	progreso."T_ActividadRealizada" AR
INNER JOIN catalogo."T_ActividadEstado" AE ON AE."Id" = AR."IdActividadEstado"
INNER JOIN catalogo."T_Actividad" A ON A."Id" = AR."IdActividad"
INNER JOIN catalogo."T_ActividadGrupo" AG ON AG."Id" = A."IdActividadGrupo"
CROSS JOIN LATERAL
(
	SELECT
		COALESCE(MAX(R."Posicion"), 0) AS "UltimaPosicion"
	FROM
		progreso."T_Respuesta" R
	WHERE
		R."IdActividadRealizada" = AR."Id"
) U
WHERE
	AE."Codigo" = 'Abandonada'
GROUP BY
	AG."Nombre"
	,A."Nombre"
	,U."UltimaPosicion"
ORDER BY
	"Veces" DESC;

/* 10. Que se confunde en la ruta: respuesta esperada frente a la dada */
SELECT
	ET."Nombre"
	,RL."RespuestaEsperada"
	,RL."RespuestaDada"
	,COUNT(*) AS "Veces"
FROM
	progreso."T_RespuestaLeccion" RL
INNER JOIN progreso."T_Respuesta" R ON R."Id" = RL."IdRespuesta"
INNER JOIN catalogo."T_EjercicioTipo" ET ON ET."Id" = R."IdEjercicioTipo"
INNER JOIN catalogo."T_RespuestaResultado" RR ON RR."Id" = R."IdRespuestaResultado"
WHERE
	RR."Codigo" = 'Incorrecto'
	AND RL."RespuestaEsperada" <> 'No Aplica'
GROUP BY
	ET."Nombre"
	,RL."RespuestaEsperada"
	,RL."RespuestaDada"
ORDER BY
	"Veces" DESC;

/* 11. Escalas mas estudiadas en la Libreria */
SELECT
	ET."Nombre"
	,N."Nombre" AS "NotaBase"
	,COUNT(*) AS "Veces"
	,ROUND(SUM(EP."DuracionMs") / 60000.0, 1) AS "Minutos"
	,SUM(EP."TotalNotaTocada") AS "NotasTocadas"
FROM
	uso."T_EscalaPracticada" EP
INNER JOIN catalogo."T_EscalaTipo" ET ON ET."Id" = EP."IdEscalaTipo"
INNER JOIN catalogo."T_Nota" N ON N."Id" = EP."IdNota"
GROUP BY
	ET."Nombre"
	,N."Nombre"
ORDER BY
	"Minutos" DESC;

/* 12. Experiencia y ultimo dia de practica por grupo: que se esta dejando de repasar */
SELECT
	AG."Nombre" AS "Grupo"
	,COALESCE(SUM(X."Puntos"), 0) AS "Puntos"
	,MAX((AR."FechaFin" AT TIME ZONE S."ZonaHoraria")::DATE) AS "UltimoDia"
FROM
	progreso."T_ActividadRealizada" AR
INNER JOIN uso."T_Sesion" S ON S."Id" = AR."IdSesion"
INNER JOIN catalogo."T_Actividad" A ON A."Id" = AR."IdActividad"
INNER JOIN catalogo."T_ActividadGrupo" AG ON AG."Id" = A."IdActividadGrupo"
LEFT JOIN progreso."T_Experiencia" X ON X."IdActividadRealizada" = AR."Id"
GROUP BY
	AG."Nombre"
ORDER BY
	"UltimoDia";
