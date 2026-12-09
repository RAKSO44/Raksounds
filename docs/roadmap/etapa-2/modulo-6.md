# Módulo 6 — Prolongaciones (decisiones)

Estado: **teoría implementada (3 hojas)**. La práctica todavía no existe: la
entrada de Ejercicios del módulo muestra "Próximamente" (`generatePractice`
devuelve `[]`).

Hasta el 2026-11-25 era la segunda mitad del Módulo 4, "Silencios y
prolongaciones" (sus hojas 3, 4 y 5). Los silencios son ahora el Módulo 5
([`modulo-5.md`](modulo-5.md)), que va antes: por eso la hoja 3 de aquí ya
puede usar silencios en la barra.

## Teoría (`components/theory/theoryPages.ts` → `prolongations`)

1. **El puntillo** — Según el boceto del usuario (2026-11-24): reproductor
   morado + interruptor (blanca con puntillo; encendido en rojo) + ":
   Activa el puntillo y escucha la diferencia". Debajo, la línea con la
   figura y la **barra de duración** partida en pulsos: lo que vale la figura
   va rayado en gris y lo que suma el puntillo, en rojo ("+ la mitad de lo
   que dura la figura"). Dos ✓: se puede poner a cualquier figura (también
   silencios) y siempre suma la mitad.
2. **La ligadura** — Mismo esquema con un interruptor de ligadura entre la 2.ª
   y la 3.ª de cuatro negras (la barra de duración muestra un sonido menos y
   la parte ligada en rojo). Tras la línea punteada: "¿Y para qué la
   ligadura, si ya existe el puntillo?": blanca ligada a corchea (duración que
   ninguna figura escribe sola) y la equivalencia blanca con puntillo =
   blanca ligada a negra.
3. **¡Experimenta un poco!** — La barra del Módulo 3 con una fila de
   silencios y dos herramientas (puntillo y ligadura): con una encendida,
   tocar una figura de la barra se lo pone o se lo quita; si no cabe o no se
   puede, la barra tiembla.

## Regla: nada fijo

Todo sale de datos (`domain/rhythm/rhythmItem.ts`): un `RhythmItem` es
`{ figure, rest, dotted, tied }`. Duración (`itemUnits`), sonidos
(`sounds`, con lo que prolonga marcado), clip (`itemsClip`, también con
silencio final hasta `lengthUnits`) y dibujo (`itemGlyph`, `restGlyph`,
`tiePath`, `phraseGlyph` en `glyph.ts`) se calculan de esas propiedades, así
que la práctica podrá usar cualquier combinación. Los silencios se dibujan a
partir de las mismas propiedades que su figura (sin plica → cuelga; hueca
con plica → se sienta; sin corchetes → zigzag; N corchetes → N bolitas).
Puntillo y ligadura son **marcas** del dibujo y se pintan con el color
`prolongation` (rojo).

## Pendiente

- Práctica del Módulo 6.
- Con el compás antes (Módulo 4), la ligadura entre compases es el ejemplo
  natural de "una duración que ninguna figura escribe sola".
