/*
	Objeto: catalogo."T_EjercicioTipo"
	Tipo de Cambio: CREATE TABLE
	Autor: Oscar Alonso Cruzalegui Castillo
	Fecha: 2026-12-25
	Descripcion: Que se pide en un ejercicio. El mismo tipo puede salir en varias lecciones.

	Rollback:
	DROP TABLE catalogo."T_EjercicioTipo";
*/
CREATE TABLE IF NOT EXISTS catalogo."T_EjercicioTipo"
(
	"Id" INTEGER GENERATED ALWAYS AS IDENTITY
	,"IdEjercicioMecanica" INTEGER NOT NULL
	,"Codigo" VARCHAR(50) NOT NULL
	,"Nombre" VARCHAR(100) NOT NULL
	,"Descripcion" TEXT NOT NULL
	,"Orden" INTEGER NOT NULL
	,"Estado" BOOLEAN NOT NULL
	,"UsuarioCreacion" VARCHAR(50) NOT NULL
	,"UsuarioModificacion" VARCHAR(50) NOT NULL
	,"FechaCreacion" TIMESTAMPTZ NOT NULL
	,"FechaModificacion" TIMESTAMPTZ NOT NULL
	,CONSTRAINT "PK_T_EjercicioTipo" PRIMARY KEY ("Id")
	,CONSTRAINT "FK_T_EjercicioTipo_EjercicioMecanica_IdEjercicioMecanica" FOREIGN KEY ("IdEjercicioMecanica") REFERENCES catalogo."T_EjercicioMecanica" ("Id")
	,CONSTRAINT "UQ_T_EjercicioTipo_Codigo" UNIQUE ("Codigo")
);

CREATE INDEX IF NOT EXISTS "IX_TEjercicioTipo_IdEjercicioMecanica" ON catalogo."T_EjercicioTipo" ("IdEjercicioMecanica");

ALTER TABLE catalogo."T_EjercicioTipo" ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "POL_TEjercicioTipo_Select" ON catalogo."T_EjercicioTipo";
CREATE POLICY "POL_TEjercicioTipo_Select" ON catalogo."T_EjercicioTipo"
	FOR SELECT
	TO authenticated
	USING ("Estado" = TRUE);

REVOKE ALL ON catalogo."T_EjercicioTipo" FROM PUBLIC, anon, authenticated;
GRANT SELECT ON catalogo."T_EjercicioTipo" TO authenticated;

COMMENT ON TABLE catalogo."T_EjercicioTipo" IS 'Que se pide en un ejercicio. El mismo tipo puede salir en varias lecciones.';
COMMENT ON COLUMN catalogo."T_EjercicioTipo"."Id" IS 'Identificador de la fila.';
COMMENT ON COLUMN catalogo."T_EjercicioTipo"."IdEjercicioMecanica" IS 'Como se responde (catalogo.T_EjercicioMecanica).';
COMMENT ON COLUMN catalogo."T_EjercicioTipo"."Codigo" IS 'Codigo fijo que une la app con esta fila. Publicado, no se cambia.';
COMMENT ON COLUMN catalogo."T_EjercicioTipo"."Nombre" IS 'Nombre visible.';
COMMENT ON COLUMN catalogo."T_EjercicioTipo"."Descripcion" IS 'Que representa; No Aplica si el nombre basta.';
COMMENT ON COLUMN catalogo."T_EjercicioTipo"."Orden" IS 'Posicion en que se muestra.';
COMMENT ON COLUMN catalogo."T_EjercicioTipo"."Estado" IS 'Borrado logico: TRUE vigente, FALSE dado de baja.';
COMMENT ON COLUMN catalogo."T_EjercicioTipo"."UsuarioCreacion" IS 'Quien creo la fila: auth.uid() desde la app, usuario del desarrollador en migraciones.';
COMMENT ON COLUMN catalogo."T_EjercicioTipo"."UsuarioModificacion" IS 'Quien hizo la ultima modificacion.';
COMMENT ON COLUMN catalogo."T_EjercicioTipo"."FechaCreacion" IS 'Fecha y hora en que se creo la fila en el servidor (UTC).';
COMMENT ON COLUMN catalogo."T_EjercicioTipo"."FechaModificacion" IS 'Fecha y hora de la ultima modificacion (UTC).';

INSERT INTO catalogo."T_EjercicioTipo"
(
	"IdEjercicioMecanica"
	,"Codigo"
	,"Nombre"
	,"Descripcion"
	,"Orden"
	,"Estado"
	,"UsuarioCreacion"
	,"UsuarioModificacion"
	,"FechaCreacion"
	,"FechaModificacion"
)
SELECT
	EM."Id"
	,D."Codigo"
	,D."Nombre"
	,D."Descripcion"
	,D."Orden"
	,TRUE
	,'ocruzalegui'
	,'ocruzalegui'
	,NOW()
	,NOW()
FROM
	(
		VALUES
			('ElegirOpcion', 'NotaNombrar', 'Nombrar la nota marcada', 'No Aplica', 1)
			,('ElegirOpcion', 'NotaReconocerOido', 'Reconocer una nota de oído', 'No Aplica', 2)
			,('Ordenar', 'NotaOrdenar', 'Ordenar notas', 'No Aplica', 3)
			,('ElegirOpcion', 'NotaVecina', 'Decir la nota anterior o siguiente', 'No Aplica', 4)
			,('ElegirOpcion', 'NotaCompletarSecuencia', 'Completar una secuencia de notas', 'No Aplica', 5)
			,('ElegirSonido', 'NotaCompararOctava', 'Elegir la más aguda o la más grave', 'No Aplica', 6)
			,('ElegirOpcion', 'NotaMismoNombre', 'Decir si dos notas se llaman igual', 'No Aplica', 7)
			,('MarcarVarios', 'NotaMarcarMismoNombre', 'Marcar las dos notas del mismo nombre', 'No Aplica', 8)
			,('ElegirOpcion', 'PulsoRegular', 'Decir si un pulso es regular', 'No Aplica', 9)
			,('TocarPulso', 'PulsoTocar', 'Tocar con el pulso', 'No Aplica', 10)
			,('ElegirTempo', 'TempoElegir', 'Elegir un pulso por su BPM', 'No Aplica', 11)
			,('ElegirOpcion', 'TempoCambio', 'Decir qué pasa al cambiar el tempo', 'No Aplica', 12)
			,('ElegirOpcion', 'TempoSignificadoBpm', 'Decir qué significa BPM', 'No Aplica', 13)
			,('ElegirOpcion', 'TempoPulsoPorSegundo', 'Contar pulsos por segundo', 'No Aplica', 14)
			,('ElegirOpcion', 'TempoComparar', 'Comparar dos metrónomos', 'No Aplica', 15)
			,('Ordenar', 'TempoOrdenar', 'Ordenar pulsos por velocidad', 'No Aplica', 16)
			,('ElegirOpcion', 'FiguraNombrar', 'Nombrar una figura', 'No Aplica', 17)
			,('ElegirOpcion', 'FiguraEncontrar', 'Encontrar una figura', 'No Aplica', 18)
			,('ElegirOpcion', 'FiguraCompararDuracion', 'Decir qué figura dura más o menos', 'No Aplica', 19)
			,('ElegirOpcion', 'FiguraMitad', 'Decir qué figura dura la mitad', 'No Aplica', 20)
			,('Ordenar', 'FiguraOrdenarDuracion', 'Ordenar figuras por duración', 'No Aplica', 21)
			,('ElegirOpcion', 'FiguraEquivalencia', 'Encontrar la misma duración', 'No Aplica', 22)
			,('ElegirOpcion', 'FiguraValorRelativo', 'Calcular el valor de una figura', 'No Aplica', 23)
			,('ElegirOpcion', 'FiguraUnida', 'Reconocer figuras unidas', 'No Aplica', 24)
			,('ElegirOpcion', 'FiguraReferenciaOido', 'Reconocer una figura de oído con referencia', 'No Aplica', 25)
			,('LlenarBarra', 'FiguraLlenarBarra', 'Llenar la barra libremente', 'No Aplica', 26)
			,('LlenarBarra', 'FiguraLlenarBarraRegla', 'Llenar la barra con una condición', 'No Aplica', 27)
			,('ElegirOpcion', 'RitmoReconocerOido', 'Elegir cómo se escribe un ritmo', 'No Aplica', 28)
			,('LlenarBarra', 'RitmoDictado', 'Escribir el ritmo que suena', 'No Aplica', 29)
			,('ElegirOpcion', 'CompasContarPulso', 'Contar los pulsos de un compás', 'No Aplica', 30)
			,('ElegirOpcion', 'CompasContar', 'Contar compases', 'No Aplica', 31)
			,('ElegirOpcion', 'CompasCuenta', 'Completar la cuenta', 'No Aplica', 32)
			,('PonerBarras', 'CompasPonerBarra', 'Poner la barra de compás', 'No Aplica', 33)
			,('PonerBarras', 'CompasPonerBarraOido', 'Poner las barras de oído', 'No Aplica', 34)
			,('TocarPulso', 'CompasTocarPulsoFuerte', 'Tocar los pulsos acentuados', 'No Aplica', 35)
			,('ElegirOpcion', 'CompasReconocerOido', 'Reconocer el compás de oído', 'No Aplica', 36)
			,('ElegirSonido', 'CompasElegirSonido', 'Elegir qué suena en un compás', 'No Aplica', 37)
			,('ElegirOpcion', 'CompasSemifuerte', 'Encontrar el pulso semifuerte', 'No Aplica', 38)
			,('ElegirOpcion', 'CompasDuracionFigura', 'Contar los pulsos de una figura en un compás', 'No Aplica', 39)
			,('ElegirOpcion', 'CompasBienLleno', 'Elegir el compás bien lleno', 'No Aplica', 40)
			,('LlenarBarra', 'CompasLlenar', 'Llenar un compás libremente', 'No Aplica', 41)
			,('LlenarBarra', 'CompasLlenarRegla', 'Llenar un compás con una condición', 'No Aplica', 42)
			,('ElegirOpcion', 'IndicadorPulso', 'Leer cuántos pulsos indica un compás', 'No Aplica', 43)
			,('ElegirOpcion', 'IndicadorFigura', 'Leer qué figura vale un pulso', 'No Aplica', 44)
			,('ElegirOpcion', 'IndicadorLeer', 'Leer un indicador de compás', 'No Aplica', 45)
			,('ElegirOpcion', 'IndicadorIdentificar', 'Decir qué indicador lleva un compás', 'No Aplica', 46)
			,('ElegirOpcion', 'SilencioEncontrar', 'Encontrar un silencio', 'No Aplica', 47)
			,('ElegirOpcion', 'SilencioNombrar', 'Nombrar un silencio', 'No Aplica', 48)
			,('ElegirOpcion', 'SilencioEmparejar', 'Emparejar una figura con su silencio', 'No Aplica', 49)
			,('Ordenar', 'SilencioOrdenar', 'Ordenar silencios por duración', 'No Aplica', 50)
			,('ElegirOpcion', 'SilencioFaltante', 'Encontrar el silencio que falta', 'No Aplica', 51)
			,('LlenarBarra', 'SilencioLlenarCompas', 'Llenar un compás con figuras y silencios', 'No Aplica', 52)
			,('LlenarBarra', 'SilencioLlenarCompasCantidad', 'Llenar un compás con un número de silencios', 'No Aplica', 53)
			,('ElegirSonido', 'SilencioElegirSonido', 'Elegir el compás que tiene silencio', 'No Aplica', 54)
			,('ElegirOpcion', 'SilencioUbicarPulso', 'Decir en qué pulso está el silencio', 'No Aplica', 55)
			,('Silenciar', 'SilencioMarcar', 'Silenciar lo que no suena', 'No Aplica', 56)
			,('TocarPulso', 'SilencioTocarRitmo', 'Tocar un ritmo con silencios', 'No Aplica', 57)
			,('ElegirSonido', 'ProlongacionInterpretacion', 'Elegir quién toca bien el compás', 'No Aplica', 58)
			,('ElegirOpcion', 'ProlongacionReconocerOido', 'Reconocer una prolongación de oído', 'No Aplica', 59)
			,('Ligar', 'ProlongacionLigar', 'Ligar lo que suena unido', 'No Aplica', 60)
			,('ElegirOpcion', 'ProlongacionEntrada', 'Decir cuándo entra la nota siguiente', 'No Aplica', 61)
			,('ElegirOpcion', 'ProlongacionContarPulso', 'Contar los pulsos de una figura con puntillo', 'No Aplica', 62)
			,('ElegirOpcion', 'ProlongacionMismaDuracion', 'Encontrar la misma duración con puntillo', 'No Aplica', 63)
			,('ElegirOpcion', 'ProlongacionContarSonido', 'Contar cuántas veces se toca', 'No Aplica', 64)
			,('TocarPulso', 'ProlongacionTocarRitmo', 'Tocar un ritmo con prolongaciones', 'No Aplica', 65)
			,('ElegirOpcion', 'ProlongacionMismoSonido', 'Encontrar la escritura que suena igual', 'No Aplica', 66)
			,('ElegirOpcion', 'ProlongacionSoloLigadura', 'Decir qué necesita ligadura', 'No Aplica', 67)
			,('ElegirOpcion', 'IntervaloIdentificar', 'Identificar el intervalo que suena', 'No Aplica', 68)
			,('ElegirSonido', 'IntervaloEncontrarNota', 'Encontrar la nota a un intervalo', 'No Aplica', 69)
			,('Cantar', 'IntervaloEntonar', 'Cantar un intervalo', 'No Aplica', 70)
			,('Cantar', 'AcordeNotaEntonar', 'Cantar una nota de lo que suena', 'No Aplica', 71)
	) AS D ("CodigoEjercicioMecanica", "Codigo", "Nombre", "Descripcion", "Orden")
INNER JOIN catalogo."T_EjercicioMecanica" EM ON EM."Codigo" = D."CodigoEjercicioMecanica"
ON CONFLICT ("Codigo") DO NOTHING;
