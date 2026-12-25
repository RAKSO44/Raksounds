# Módulo 6 — Prolongaciones (decisiones)

Estado: **teoría (3 hojas) y práctica (2 lecciones más una mixta)
implementadas**. La práctica es del 2026-12-24; falta que el usuario la pruebe.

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

## Práctica (`domain/lessons/prolongationsPractice.ts`)

Rehecha el 2026-12-24. La primera versión copiaba la plantilla del Módulo 5
(reconocer, nombrar, ordenar, qué figura falta, poner la barra…) y el usuario la
rechazó: varios ejercicios no aportaban nada. Esta parte de lo que de verdad
falla.

### Qué dice la investigación

- Un error típico con la negra con puntillo es **cortarla** (dura un pulso y
  la corchea entra antes):
  [Ledutu](https://ledutu.com/en/learn/piano/dotted-notes-and-longer-ties/).
- Con la ligadura, **volver a tocar** la segunda nota (Ledutu).
- La causa es no sentir la división del pulso: hace falta más práctica de
  corcheas, no más puntillos sueltos
  ([MRA Music Place](https://mramusicplace.net/2016/04/21/why-are-dotted-rhythms-such-a-problem/)).
- La mejor estrategia es **quitar primero** el puntillo o la ligadura, dominar el
  ritmo y volver a ponerlos
  ([The Instrumentalist](https://theinstrumentalist.com/october-2018/helping-students-master-rhythm/)).
- Comparar lo escrito con lo que suena y encontrar la diferencia es un ejercicio
  habitual de entrenamiento auditivo
  ([Baylor](https://openbooks.library.baylor.edu/eartraining/?p=425), leído solo
  en el resumen del buscador).

Son sobre todo artículos de profesores; no se encontró un estudio controlado
sobre puntillos. De ahí el filtro: **cada ejercicio entrena sostener la nota
entera, no volver a tocarla o entrar a tiempo después**. Lo que no, fuera.

### Lecciones

| # | Lección 1: el puntillo | Lección 2: la ligadura | Mixta |
|---|---|---|---|
| 1 | ¿Cuántos pulsos dura? | ¿Cuántas veces tocas aquí? | ¿Cuál suena? (puntillo) |
| 2 | **¿Quién toca bien?** (blanca) | **¿Quién toca bien?** (pulsos) | ¿En qué momento se toca la nota azul? |
| 3 | **¿En qué momento se toca la nota azul?** | Liga lo que suena unido | TAP, sin guía (puntillo) |
| 4 | TAP sin puntillo | TAP sin ligadura | ¿Cuál suena igual? |
| 5 | TAP con puntillo | TAP con ligadura | ¿Cuál suena? (ligadura) |
| 6 | ¿Qué dura lo mismo que la negra con puntillo? | ¿En qué momento? (mitad de pulso) | Liga dos |
| 7 | ¿En qué momento? (mitad de pulso) | TAP sin ligadura (corcheas) | TAP, sin guía (ligadura) |
| 8 | TAP sin puntillo (corcheas) | TAP con ligadura (corcheas) | ¿Quién toca bien? |
| 9 | TAP con puntillo (corcheas) | Liga lo que suena unido (corcheas) | Dictado |
| 10 | ¿Quién toca bien? (negra) | ¿Cuál suena igual? | Dictado (con ligadura) |
| 11 | **¿Cuál suena?** | ¿Cuál no se puede escribir con una sola figura, ni con puntillo? | |
| 12 | Dictado | Dictado | |

- **¿Quién toca bien este compás?** (`clip-choice` con `written`): tres versiones;
  las dos malas son los errores de siempre, no ritmos al azar. Al corregir, cada
  una dice cuál era ("Se cortó", "Repitió").
- **¿Cuál de estos compases suena?**: tres compases escritos que solo cambian en la
  prolongación. Suena uno cualquiera de los tres.
- **¿En qué momento se toca la nota azul?**: "Justo en el pulso 2", "Entre el pulso
  2 y el 3". Siempre se ofrece el momento en que se caería por ignorar la
  prolongación. No suena hasta corregir.
- **TAP en pareja**: el mismo compás sin la prolongación y, enseguida, con ella.
- **Liga lo que suena unido** (`tie`, vista `MarkByEarView`).

### Calificar el TAP con corcheas

`patternSlots` parte cada pulso en dos si algo entra a mitad de pulso (el
metrónomo marca solo los pulsos; la mitad se escribe con un punto). Va más despacio (60–66). Además, `everyNote`: una nota que
falla en todas las vueltas no se perdona, porque es justo la corchea que entra
antes de tiempo. La latencia se mide contra las notas del ritmo; en los demás TAP
sigue igual que antes.

### Decisiones

Del usuario (2026-12-24):

- Reparto en puntillo, ligadura y mixta; "¿puntillo o ligadura?" se trabaja al
  final de la Lección 2 y en la mixta.
- Al escribir se usan las **herramientas** de "¡Experimenta un poco!"
  (`FillBarExercise.tools`). Cada lección saca solo la suya.
- En el TAP se toca **solo donde empieza cada sonido**. No se mantiene pulsado.
- La ligadura que cruza la barra de compás **no** entra todavía.

- **Nada de contar "1 y 2 y"**: no se entendía qué era la "y". Los momentos se
  dicen con palabras.
- **La nota por la que se pregunta va en azul**: "la nota larga" podía ser
  cualquiera.
- **Las opciones no son frases sobre lo que pasó.** "Duró solo 1 pulso" y "se tocó
  dos veces" eran verdad a la vez (al repetirla, la primera dura 1 pulso) y se
  marcaba mal una respuesta cierta. Son compases escritos, y un test exige que
  solo uno suene como lo que se oye.

Otras reglas:

- **Todo compás dice cuál es** (2026-12-25, ver
  [`modulo-4.md`](modulo-4.md#decisiones)): también el del TAP y "¿Cuál de estos
  compases de 4/4 suena?".
- **Sin síncopas**: la negra con puntillo va en el pulso y antes de su corchea.
  Única excepción a no cruzar el tercer pulso: ligar la 2.ª y la 3.ª negra, que
  es el ejemplo de la hoja 2. Sin saltillo (Patrones rítmicos 3).
- **El dictado acepta puntillo o ligadura** si suena igual (`soundsAlike`).
- El `WrittenId` lleva las marcas en el texto: `quarter.` (puntillo), `quarter~`
  (ligada a la siguiente), `rest:half.`.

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

- Con el compás antes (Módulo 4), la ligadura entre compases es el ejemplo
  natural de "una duración que ninguna figura escribe sola". Primero en la
  teoría y después en los ejercicios.
