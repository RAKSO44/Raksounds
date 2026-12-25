# Módulo 4 — Compases y métrica (decisiones)

Estado: **teoría (3 hojas) y práctica (2 lecciones más una mixta)
implementadas**. El 6/8 se separó el 2026-12-24 y es el
[Módulo 16](../etapa-4/modulo-16.md). La práctica es de 2026-12-24 y está pendiente de la prueba
del usuario en el teléfono: qué ejercicios se quedan puede cambiar.

El usuario pidió el 2026-12-09 que esta vez el módulo lo diseñara Claude,
siguiendo la forma de los anteriores e investigando la teoría (sin
adivinarla). Las fuentes están al final. El nombre del módulo se conserva:
"compás" es la unidad entre barras y "métrica" es cómo se organizan los
pulsos fuertes y débiles. El módulo enseña las dos cosas.

## Teoría (`components/theory/theoryPages.ts` → `meter`)

Rehecha el 2026-12-09 con el feedback del usuario (la primera versión tenía
4 hojas: compás, barras, cifra indicadora y compases de 2/4, 3/4 y 4/4).

1. **¿Qué es un compás?**: de frente y corto: "Un compás es un grupo de
   pulsos: como una cajita donde siempre caben los mismos", y "cada compás se
   separa del siguiente con una barra de compás". Una línea de DOS compases
   de cuatro negras con la cuenta debajo y una llave morada "un compás" bajo
   cada uno (`BarBraces`): así se ve dónde empieza y termina cada uno. Al
   escucharla, el primer pulso de cada compás suena acentuado. Tres ✓ (sin
   "Nota que:"): empieza con un pulso fuerte, la cuenta vuelve a 1, y la barra
   no suena ni dura.
2. **El indicador de compás**: dos ruedas (`NumberWheel`, como la hora del
   iPhone: se arrastran arriba/abajo y vibran en cada número) con el
   numerador en azul (1 a 12) y el denominador en rojo (1, 2, 4, 8, 16).
   Se ve como un indicador escrito: un número grande sobre otro, con una
   raya entre los dos como en el dibujo del usuario; cada rueda muestra un
   solo número y los vecinos solo asoman mientras se arrastra (la primera
   versión dejaba asomar un vecino y no se entendía). A su derecha, en un recuadro, "Cada compás tiene
   **cuatro** pulsos, y cada pulso equivale a una **negra**" (solo cambian la
   palabra azul y la roja) y debajo cómo se lee ("cuatro cuartos"). Debajo,
   una línea de pulsos (`PulseLine`, como el dibujo del usuario): una marca
   roja por pulso, la del fuerte más alta, barras y llaves "un compás". Va sin
   figuras A PROPÓSITO: con negras se entendería que en un 4/4 solo van
   negras. Va JUSTO debajo del indicador, para que se vea que cambiarlo
   cambia los compases. Debajo, un botón reproduce esos pulsos (`meterPulseClip`) con la línea
   roja, y una barra de tempo (`BpmSlider`, "♩ = 80 BPM") cambia el tempo de
   la NEGRA: así el denominador se oye (4/8 va el doble de rápido que 4/4).
   Cambiar el compás o el tempo corta lo que suena. Nada de texto fijo entre
   el tempo y los compases: lo explica la frase del recuadro. Luego, por qué un 4 es la
   negra (fila de las cinco figuras con 1, 2, 4, 8 y 16) y un 4/4 lleno de
   formas sencillas (cuatro negras; dos blancas). Dos ✓: se escribe una sola vez, y lo de dentro suma justo sus
   pulsos.
3. **La métrica**: "Dentro del compás hay pulsos fuertes y débiles. Cómo se
   reparten se llama métrica". Los más comunes son 3/4 y 4/4 (selector
   tipo segmento), con dos compases de una figura por pulso, su cuenta, el
   patrón de acentos (sale de `beatStrength`) y dónde se oye: vals, pop/rock
   (con la C). Dos ✓: el primero siempre es el fuerte, y en 4/4 el tercero es
   semifuerte.

## Práctica (`domain/lessons/module4Practice.ts`)

Dividida como el Módulo 3, para no meter mucha información nueva de golpe:

| Conjunto | Tema | Ejercicios |
|---|---|---|
| Lección 1 | El compás y el pulso fuerte, solo con pulsos: sin figuras ni indicador | 12 |
| Lección 2 | El indicador, con 3/4 y 4/4 | 12 |
| Mixta | 3/4 y 4/4, con menos ayudas | 12 |

**Orden actual** (2026-12-24, suavizado tras la primera prueba del usuario):

| # | Lección 1 | Lección 2 | Mixta |
|---|---|---|---|
| 1 | Pulsos por compás | Pulsos según el indicador | Leer el indicador |
| 2 | Pulsos por compás (el otro) | Lo mismo, el otro | ¿Cuál está bien lleno? |
| 3 | ¿Cuántos compases hay? | Figura del pulso | De oído: 3/4 o 4/4 |
| 4 | Número que falta | Leer el indicador | TAP sin cuenta |
| 5 | Número que falta (el otro) | ¿Qué compás es? (pulsos) | ¿Qué compás es? |
| 6 | Pon la barra, con cuenta | Llena un 4/4 | Pon la barra |
| 7 | Pon las barras, sin cuenta | Llena un 3/4 | Llena como quieras |
| 8 | TAP en el fuerte, 4 | ¿Cuál está bien lleno? | ¿Cuál suena en 3/4? |
| 9 | TAP en el fuerte, 3 | Pon la barra (3/4) | TAP sin cuenta (el otro) |
| 10 | De oído: ¿de 3 o de 4? | ¿Qué compás es? (figuras) | Pon las barras de oído |
| 11 | ¿Cuál suena de 4? | De oído: 3/4 o 4/4 | Llena con regla |
| 12 | De oído: ¿de 3 o de 4? | Llena con regla (3/4) | Dictado |

- **De oído, solo pulsos.** Se quitó el ejercicio que tocaba un ritmo sobre el
  compás: sus notas competían con los acentos, que son lo único que dice qué
  compás es, y parecían al azar (usuario).
- **Qué se suavizó**: el dictado y "Pon las barras" de oído quedan solo en la
  mixta; en las lecciones 1 y 2 lo de oído va despacio (hasta 108); con
  figuras se pone UNA barra, entre dos compases.
- **Llenar el compás empieza vacío**; solo el dictado trae su primera figura.
- **El TAP dibuja su compás** (`BarCounter`): línea entre barras, una marca por
  pulso más alta cuanto más fuerte, y la cuenta debajo, como en la teoría. Se
  enciende la que suena, en rojo si toca pulsar. Reemplaza a la fila de
  círculos numerados, y los toques son rayitas (también en el Módulo 2).
- **Una sola mecánica nueva, "Pon las barras"** (`place-bars`): se toca un
  punto entre dos pulsos o figuras para poner una barra, y otra vez para
  quitarla. Es la única en la que se CONSTRUYEN compases, y sirve después para
  leer charts. Va de menos a más: con la cuenta, sin ella, de oído y con
  figuras (ahí, una sola barra). Pocas figuras, para que los sitios se puedan tocar.
  Mientras se responde todos los pulsos se ven iguales: el fuerte más alto
  delataría la respuesta.
- **TAP solo en el pulso fuerte**: el del Módulo 2 con acentos.
- **Llenar el compás, elegir y dictado** son los del Módulo 3, con la
  capacidad y el pulso del indicador.
- **Sin 2/4, y el 2 nunca es opción falsa** al contar pulsos de oído: el
  semifuerte del 4 lo haría defendible. Se usa el 5.
- **Cambió el 2026-12-25** (`docs/features/home.md`): los fallos se corrigen en el momento o en "Repasar fallos", y la lección se completa con el 80 % resuelto. Antes: 
  **los fallos vuelven al final** hasta acertarlos, como en el Módulo 3, salvo
  el TAP, que vuelve UNA vez: con la latencia de unos audífonos Bluetooth
  alguien podría no salir nunca de la lección.

## Decisiones

- **Desde la Lección 2, el compás siempre se sabe** (usuario, 2026-12-25: "no
  soy adivino"). Vale para este módulo y todos los siguientes: un compás
  dibujado lleva su indicador delante, y si solo suena, el enunciado dice en
  cuál está ("Escucha este compás de 3/4: …"). Única excepción: que
  reconocerlo SEA el ejercicio ("Escucha y elige el compás", "¿Qué indicador
  lleva?", "Pon las barras" de oído). Lo exige `meterShown.test.ts`; un módulo
  nuevo con compases se añade ahí. La Lección 1 no lo lleva porque aún no se
  ha enseñado.
- **"Indicador de compás", nunca "cifra indicadora"**, y se lee como
  fracción: "tres cuartos", "seis octavos", "un cuarto" (`meterReading`).
  "Tres por cuatro" también es una lectura extendida, pero el usuario eligió
  esta.
- **Nada de partituras todavía**: no se nombran, y de las barras solo queda
  la de compás. La doble barra y la barra final tendrán su módulo.
- **Sin 2/4.** Los comunes que se enseñan son 3/4, 4/4 y 6/8 (pedido del
  usuario). El 6/8 se cuenta en seis, con la corchea de pulso; no se habla de
  compases simples/compuestos.
- **Espaciado de partitura en las líneas con compás** (como MuseScore): cada
  compás mide lo mismo, lo escrito arranca con aire tras la barra
  (`scoreLineBarLead`) y se reparte por duración hasta la barra siguiente.
  La línea roja pasa por cada nota en su pulso y cruza el aire de la barra
  en lo que dura el último pulso, en vez de ir a velocidad fija sobre una
  regla (`lineLayout` + `playheadStops`). Las líneas sin compás (Módulos 3,
  5 y 6) siguen como regla, porque su barra de duración depende de ella.
- **El semifuerte suena distinto** (pedido el 2026-12-09: en 6/8 no se
  notaba). El metrónomo tiene tres golpes por compás: el fuerte, agudo y a
  pleno; el semifuerte, un débil apenas marcado (un semitono más agudo y algo
  más fuerte: a medio camino del fuerte sonaba demasiado acentuado); y el
  débil, el más grave y suave. La cuenta lo distingue además por color: el fuerte en rojo,
  el semifuerte oscuro y los débiles tenues. Vale para todo pulso por compases
  (también el 4/4 de los Módulos 3, 5 y 6); el corazón del pulso continuo
  sigue con fuerte y débil.

## Implementación

- Dominio (`domain/rhythm/meter.ts`): un `Meter` es `{ beats, beatFigure }`.
  De ahí salen el denominador (`denominatorOf`), la duración del compás
  (`barUnitsOf`), la fuerza de cada pulso (`beatStrength`, semifuerte a la
  mitad en 4 y 6), la cuenta que vuelve a 1 (`beatCount`) y la lectura
  (`meterReading`, `numberWord`). `METERS` son 3/4, 4/4 y 6/8.
- `ScoreLine` con `meter`: espaciado por compás (`notation/lineLayout.ts`),
  barras entre compases, y según se pida el indicador (`TimeSignature`), la
  cuenta (`BeatCount`) y las llaves (`showBarBraces`).
- Pulso por compás: `itemsClip` recibe `pulseUnits` (la corchea en 6/8: cada
  corchea dura un golpe) y `beatsPerBar`; `useClipPlayer` lo convierte en la
  fuerza de cada golpe (`pulseStrengths`) y el metrónomo la hace sonar
  (`IMetronome.play(onsets, { strengths })`). `useRhythmDemos.toggle` recibe el `Meter` entero.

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

- Probar la práctica en el teléfono: el TAP en 6/8, si los puntos de "Pon las
  barras" se tocan con comodidad y si se distinguen de oído 3/4 y 6/8.
- Probar en el teléfono el arrastre de las ruedas dentro de la hoja (que no
  pelee con el scroll) y el cruce de la línea roja entre compases.
