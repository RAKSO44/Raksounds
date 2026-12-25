# Módulo 5 — Silencios (decisiones)

Estado: **teoría (2 hojas) y práctica (2 lecciones más una mixta)
implementadas**. La práctica es del 2026-12-24 y el usuario la probó y
aprobó sus ejercicios el mismo día.

Hasta el 2026-11-25 era la primera mitad del Módulo 4, "Silencios y
prolongaciones". Se dividió en dos módulos (este y el 6, Prolongaciones) y
"Compases y métrica" pasó a ser el Módulo 4 (ver `docs/roadmap/roadmap.md`).
Las hojas se repartieron sin cambiar nada: la 1 y la 2 quedaron aquí; el
puntillo, la ligadura y "¡Experimenta un poco!" están en
[`modulo-6.md`](modulo-6.md).

## Teoría (`components/theory/theoryPages.ts` → `rests`)

1. **¿Qué es un silencio?** — "Es una figura musical que representa una
   pausa" (resaltado, sin subrayar: no abre definición). Botón de reproducir
   morado arriba, con la instrucción al lado (sin "Prueba:" ni recuadro
   punteado). Debajo, un compás de 4/4 con su indicador y cuatro negras
   (espaciadas como en una partitura, con aire tras el indicador): tocar una
   la cambia por su silencio. Al reproducir, la línea roja del pulso la recorre. Cierra
   con "Nota que:" (dos puntos, con mayúscula).
2. **¿Qué silencios existen?** — La tabla de figuras con la columna
   **Silencio** (sin columna de pulsos: la redonda no vale 4 pulsos en todos
   los compases, y el compás venía después). Tocar la figura o su silencio
   abre el detalle (cuánto dura y un truco: el de redonda cuelga de la
   línea, el de blanca se sienta en ella). Luego, con un ✓: "Como ves, ocupar
   lo mismo NO ES sonar igual", con tres compases de 4/4 (cada uno con su
   indicador): dos blancas / cuatro negras / negra, silencio de negra,
   negra, silencio de negra (2026-12-09; antes eran media redonda), cada uno
   con su reproductor y su línea.

Desde el Módulo 4 el compás ya se sabe leer: **toda línea rítmica de los
Módulos 5 y 6 lleva su indicador de 4/4** (`FOUR_FOUR` en
`domain/rhythm/meter.ts`) y se espacia por compás (`lineLayout`), así la
primera figura no queda pegada al principio.

## Práctica (`domain/lessons/module5Practice.ts`)

Un silencio tiene dos dificultades: reconocer su dibujo (y que dura lo mismo
que su figura) y sentir que el pulso sigue aunque nada suene. Cada lección va
en ese orden: **ver → sumar → oír → tocar → escribir**.

| # | Lección 1: redonda, blanca y negra (4/4) | Lección 2: corchea y semicorchea (3/4 y 4/4) | Mixta: todos (3/4 y 4/4) |
|---|---|---|---|
| 1 | ¿Cuál es el silencio de negra? | ¿Cuál es el silencio de corchea? | ¿Cómo se llama? |
| 2 | ¿Cómo se llama? (redonda o blanca) | ¿Cómo se llama? | ¿Cuál dura lo mismo? |
| 3 | ¿Cuál es? (el otro) | ¿Qué silencio dura lo mismo? | Ordena los cinco |
| 4 | ¿Qué silencio dura lo mismo? | ¿Qué figura dura lo mismo? | ¿Cuál llena justo? |
| 5 | ¿En cuál hay silencio? (de oído) | Ordena cuatro silencios | ¿En qué pulso está? |
| 6 | ¿En qué pulso está el silencio? | ¿En cuál hay silencio? (notas cortadas) | TAP, sin guía |
| 7 | **Silencia lo que no suena** (1) | ¿Qué silencio falta? | ¿Qué silencio falta? (con otro puesto) |
| 8 | **TAP en las negras, callar en los silencios** | TAP con más silencios, o en 3/4 | Escucha y elige |
| 9 | ¿Qué silencio falta? | Silencia lo que no suena (corcheas) | Silencia lo que no suena (2) |
| 10 | Llena con figuras y silencios | Llena con figuras y silencios | Pon la barra |
| 11 | Escucha y elige cómo se escribe | Escucha y elige cómo se escribe | Llena con N silencios |
| 12 | Silencia lo que no suena (2) | Llena un 3/4 con N silencios | Escucha y elige (corcheas) |
| 13 | | | Dictado en 3/4 |
| 14 | | | Dictado en 4/4 |

**Mecánicas nuevas** (las demás son las de los Módulos 3 y 4):

- **Silenciar lo que no suena** (`silence`): se ve un compás lleno de notas y se
  oye con algunas calladas; tocar una la cambia por su silencio, el mismo gesto
  de la hoja 1. Es el paso entre reconocer y el dictado: solo se pregunta DÓNDE
  falta un sonido.
- **TAP con silencios** (`tap` con `pattern`): se toca un compás escrito, dos
  veces seguidas, y se calla en sus silencios sin perder el pulso. Tocar en un
  silencio corre los toques siguientes y se falla. En las lecciones se enciende
  lo que suena; en la mixta hay que llevar la cuenta.

Decisiones:

- **Todo compás dice cuál es** (2026-12-25; la regla está en
  [`modulo-4.md`](modulo-4.md#decisiones)): el TAP dibuja su indicador y los
  ejercicios de oído lo nombran en el enunciado.
- **El silencio de corchea va siempre después de su corchea**, nunca delante:
  callar en el pulso y sonar entre dos es el contratiempo (Módulo 18). Tampoco
  hay síncopas. Lo comprueba un test con 200 semillas.
- **La semicorchea y su silencio solo se leen.** De oído se llega hasta la
  corchea.
- **De oído, lo que se compara es una nota larga contra una nota y su
  silencio** (blanca / negra y silencio): ocupan lo mismo y no suenan igual, que
  es justo lo que cierra la teoría.
- **El dictado acepta toda escritura que suene igual** (dos silencios de corchea
  por uno de negra): de oído no se distinguen (`soundsAlike`).
- **En 3/4 no se ofrece el silencio de blanca**: ahí se escriben dos de negra.
- Sin dictado en las lecciones, como en el Módulo 4: solo en la mixta.
- Lo escrito en cualquier ejercicio es un `WrittenId`: una figura (`quarter`) o
  su silencio (`rest:quarter`).

## Regla: nada fijo

Silencios, puntillo y ligadura comparten el mismo modelo; está descrito en
[`modulo-6.md`](modulo-6.md#regla-nada-fijo).

## Pendiente

- La hoja 2 dejó fuera la columna de pulsos porque el compás venía después;
  ahora el compás (Módulo 4, ya con teoría) va antes, así que se puede revisar.
- En la barra, un silencio va en el recuadro del color de su figura (decisión
  abierta en la propuesta; se puede cambiar).
