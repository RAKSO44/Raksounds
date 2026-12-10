# Módulo 4 — Compases y métrica (decisiones)

Estado: **teoría implementada (3 hojas)**. La práctica todavía no existe: la
entrada de Ejercicios del módulo muestra "Próximamente" (`generatePractice`
devuelve `[]`).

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
   reparten se llama métrica". Los más comunes son 3/4, 4/4 y 6/8 (selector
   tipo segmento), con dos compases de una figura por pulso, su cuenta, el
   patrón de acentos (sale de `beatStrength`) y dónde se oye: vals, pop/rock
   (con la C) y, en 6/8, que el pulso es la corchea y se cuenta "1, 2, 3, 4,
   5, 6" (baladas, canciones de cuna). Dos ✓: el primero siempre es el
   fuerte, y en 4/4 y 6/8 el de la mitad es semifuerte.

## Decisiones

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

- Práctica del Módulo 4 (el roadmap propone contar pulsos, identificar
  cuántos tiene un compás, reconocer compases y diferenciar por métrica).
- Probar en el teléfono el arrastre de las ruedas dentro de la hoja (que no
  pelee con el scroll) y el cruce de la línea roja entre compases.
