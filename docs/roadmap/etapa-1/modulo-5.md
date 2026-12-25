# Módulo 5 — Silencios (decisiones)

Estado: **teoría implementada (2 hojas)**. La práctica todavía no existe: la
entrada de Ejercicios del módulo muestra "Próximamente" (`generatePractice`
devuelve `[]`).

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

## Regla: nada fijo

Silencios, puntillo y ligadura comparten el mismo modelo; está descrito en
[`modulo-6.md`](modulo-6.md#regla-nada-fijo).

## Pendiente

- Práctica del Módulo 5.
- La hoja 2 dejó fuera la columna de pulsos porque el compás venía después;
  ahora el compás (Módulo 4, ya con teoría) va antes, así que se puede revisar.
- En la barra, un silencio va en el recuadro del color de su figura (decisión
  abierta en la propuesta; se puede cambiar).
