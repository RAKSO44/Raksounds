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
   Activa el puntillo y escucha la diferencia". Debajo, un compás de 4/4 con
   su indicador y la **barra de duración** (ver abajo): lo que suma el
   puntillo aparece en rojo, alargando la pastilla ("+ la mitad de lo que
   dura la figura"). El puntillo se dibuja más grueso que el de imprenta
   (radio 0,3 espacios): con 0,2 casi no se notaba. Dos ✓: se puede poner a cualquier figura (también
   silencios) y siempre suma la mitad.
2. **La ligadura** — Mismo esquema con un interruptor de ligadura entre la 2.ª
   y la 3.ª de cuatro negras: una unión roja junta sus dos pastillas azules
   (se tocan como un solo sonido, pero las dos figuras siguen a la vista). Tras la línea punteada: "¿Y para qué la
   ligadura, si ya existe el puntillo?": blanca ligada a corchea (duración que
   ninguna figura escribe sola) y la equivalencia blanca con puntillo =
   blanca ligada a negra.
3. **¡Experimenta un poco!** — La barra del Módulo 3, ahora un compás de 4/4
   con su indicador, con una fila de silencios y dos herramientas con su
   nombre escrito ("Puntillo", "Ligadura"): con una encendida, tocar una
   figura de la barra se lo pone o se lo quita; si no cabe o no se puede, la
   barra tiembla. Simplificada el 2026-12-09: el botón de escuchar va
   ARRIBA de la barra (antes, bajo unas instrucciones largas, obligaba a
   bajar para darle play y subir para ver la línea roja), con una sola línea
   de ayuda que cambia según lo que hace tocar (llenar, compás lleno, o la
   herramienta encendida). Se escucha con los acentos del 4/4.

### Barra de duración (rediseño 2026-12-09)

La primera versión (una barra rayada partida en pulsos) no se entendía: no
se veía qué se prolongaba. Ahora es como la barra de progreso de los
ejercicios: una pista y, encima, **una pastilla azul de color entero por
cada NOTA**, bajo su figura y tan larga como vale; un silencio deja la pista
vacía. Lo que prolonga va en rojo, pero distinto según qué es:

- El **puntillo** alarga la pastilla de su figura en rojo (es la misma nota).
- La **ligadura** NO reemplaza a la nota ligada (primera versión: la segunda
  pastilla se volvía roja entera, y el usuario lo rechazó: "estoy ligando,
  no prolongando y reemplazando lo que viene"). Las dos pastillas azules
  siguen y el rojo llena todo el hueco entre ellas, a su mismo alto y ceñido a
  sus puntas redondas, con el brillo claro corriendo seguido de una a otra,
  también sobre el rojo: se lee como UNA sola barra (2026-12-24, dibujo del usuario; antes era un eslabón más
  fino montado encima, que no parecía unirlas).

Todo con una animación corta de salida (`motion.progress`): la pastilla
crece o se acorta y la unión se abre desde el centro del hueco. Sigue el espaciado de la línea
(`LineLayout.edgeOf`), con o sin compás.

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
