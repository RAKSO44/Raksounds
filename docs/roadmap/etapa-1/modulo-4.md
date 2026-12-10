# Módulo 4 — Compases y métrica (decisiones)

Estado: **teoría implementada (4 hojas)**. La práctica todavía no existe: la
entrada de Ejercicios del módulo muestra "Próximamente" (`generatePractice`
devuelve `[]`).

El usuario pidió el 2026-12-09 que esta vez el módulo lo diseñara Claude,
siguiendo la forma de los anteriores e investigando la teoría (sin
adivinarla). Las fuentes están al final. El nombre del módulo se conserva:
"compás" es la unidad entre barras y "métrica" es cómo se organizan los
pulsos fuertes y débiles. El módulo enseña las dos cosas.

## Teoría (`components/theory/theoryPages.ts` → `meter`)

1. **¿Qué es un compás?**: retoma "algunos pulsos son más fuertes que
   otros" del Módulo 2. Los fuertes llegan cada cierta cantidad de pulsos y
   la música se ordena en grupos: cada grupo es un compás. Hay una línea con
   tres compases de cuatro negras, sus barras, la barra final y la **cuenta
   de los pulsos** debajo (1 2 3 4 | 1 2 3 4…, con el fuerte en el rojo del
   pulso). Al escucharla, el primer pulso de cada compás suena acentuado.
   Tres ✓: cada compás empieza con un pulso fuerte, la cuenta vuelve a 1 y,
   mientras el compás no cambie, todos tienen los mismos pulsos.
2. **Las barras de compás**: las tres que más se ven, cada una dibujada
   sobre un trozo de línea (`BarLineSample`): barra de compás (separa
   compases), doble barra (separa partes o avisa de un cambio, p. ej. de
   compás) y barra final (fina + gruesa: el final de la obra). Dos ✓: las
   barras no suenan ni duran, y lo que hay entre dos barras es un compás. La
   barra de repetición (con puntos) se dejó fuera: es otro concepto (repetir)
   y no hace falta todavía.
3. **La cifra indicadora**: el numerador dice cuántos pulsos tiene cada
   compás y el denominador, qué figura vale un pulso, con un 3/4 de ejemplo
   ("se lee *tres por cuatro*"). Después explica por qué un 4 es la negra:
   es la figura de la que caben 4 en una redonda (fila de las cinco figuras
   con 1, 2, 4, 8 y 16). Eso cierra el "un pulso = una negra" que el Módulo 3
   dejó pendiente para este módulo. Hay una línea en 3/4 con dos compases
   escritos distinto (blanca + negra, y tres negras) que suman lo mismo. Dos
   ✓: se escribe una sola vez (y otra vez solo si el compás cambia), y lo de
   dentro suma justo sus pulsos.
4. **Compases de 2/4, 3/4 y 4/4**: un selector tipo segmento (el elegido
   `solid`, el resto `selectable`) y dos compases de negras del elegido,
   con su cifra y su cuenta. En un recuadro van el patrón de acentos, que
   sale de `beatStrength` y no está escrito a mano, y dónde se oye: 2/4 en
   marchas y polkas, 3/4 en el vals, y 4/4, el más usado en pop y rock, que
   a veces se escribe con una C. Dos ✓: el primero siempre es el fuerte, y
   en 4/4 el tercero es semifuerte.

## Decisiones

- **Solo compases con la negra de pulso.** El temario son 2/4, 3/4 y 4/4. El
  denominador se explica con las cinco figuras para que se entienda el
  número, pero no se muestra ningún compás de otro denominador.
- **No se habla de compás simple/compuesto ni de binario/ternario.** No está
  en el temario y ninguna hoja lo necesita.
- **No se dice que la cifra "no es una fracción".** Ninguna fuente
  consultada lo afirma de forma explícita. Se dibuja como se escribe: un
  número sobre otro y sin raya.
- **El semifuerte se enseña, pero no suena distinto.** El metrónomo tiene
  dos golpes, el acentuado y el débil, así que en 4/4 el tercer pulso suena
  como débil. La cuenta lo distingue por color: el fuerte en rojo, el
  semifuerte oscuro y los débiles tenues.

## Implementación

- Dominio (`domain/rhythm/meter.ts`): un `Meter` es `{ beats, beatFigure }`.
  De ahí salen el denominador (`denominatorOf`, cuántas caben en una
  redonda), la duración del compás (`barUnitsOf`), la fuerza de cada pulso
  (`beatStrength`) y la cuenta que vuelve a 1 (`beatCount`). `METERS` son los
  tres del módulo.
- `ScoreLine` acepta un `meter`: dibuja las barras entre compases (a mitad
  del aire entre la última figura de un compás y la primera del siguiente) y,
  según se pida, la cifra indicadora (`TimeSignature`), la cuenta
  (`BeatCount`) y la barra final (`finalBar`).
- Acento por compás: el clip y el metrónomo reciben `beatsPerBar`, y el
  primer golpe de cada compás suena acentuado. Reemplaza al antiguo
  `accentFirstPulse`/`accentFirst`, que solo acentuaba el primer golpe. La
  barra de "¡Experimenta un poco!" del Módulo 3 usa `beatsPerBar: 4` y suena
  igual que antes.

## Fuentes consultadas (2026-12-09)

- Wikipedia (es), "Compás (música)": definición, líneas divisorias, cifra
  indicadora, la doble barra que indica un cambio de compás, los acentos de
  2/4, 3/4 y 4/4 (fuerte – débil – medio fuerte – débil), marchas y polkas en
  2/4, vals en 3/4 y la C del 4/4.
- Wikipedia (en), "Bar (music)" y "Time signature": barra simple, doble
  barra (separa secciones) y barra fina + gruesa (final de la obra). Dónde
  va la cifra indicadora. El 4/4 es el más común en rock, blues, country,
  funk y pop.
- LumenLearning, "Time Signature" (Music Appreciation): el número de abajo es
  la figura que vale un pulso y el de arriba cuántos pulsos hay. El primer
  tiempo se acentúa, y en compases de cuatro el tercero también, aunque
  menos.
- LilyPond, glosario musical, "double bar line": marca el final de una
  sección. OnMusic Dictionary, "final barline": la última barra, con la
  segunda línea más gruesa.

## Pendiente

- Práctica del Módulo 4 (el roadmap propone contar pulsos, identificar
  cuántos tiene un compás, reconocer compases y diferenciar por métrica).
- Si algún día hace falta que el semifuerte suene, el metrónomo necesitará
  un tercer golpe.
