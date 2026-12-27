---
name: crear-modulo
description: Flujo para crear, rehacer o dividir un módulo de la ruta de aprendizaje de Raksound (Home), en su teoría o en su práctica. Investiga cómo se enseña el tema, propone el enfoque, espera el OK, construye y revisa. Úsala SIEMPRE que el usuario pida trabajar un módulo, aunque el pedido sea de una línea ("hagamos el módulo 7", "ahora los ejercicios de tonos y semitonos", "sigamos con alteraciones").
---

# Crear un módulo de la ruta

El usuario pide los módulos con una frase corta. Lo que esa frase no dice sale de
aquí, de los módulos ya hechos y de la investigación, no de la imaginación.

```
A. Teoría     investigar → proponer → OK del usuario → construir → revisar → entregar → pulir
B. Práctica   investigar → proponer → OK del usuario → construir → revisar → entregar → pulir
```

- **Primero la teoría, después la práctica.** B empieza cuando el usuario lo pide.
- **Hay dos paradas obligatorias**: no se toca código hasta que apruebe cada
  propuesta. Si pide saltarse una ("hazlo directo"), se le hace caso esa vez.
- **Pulir no reinicia el flujo.** Un ajuste ("quita esto", "que suene al tocar") se
  hace y ya. Solo se vuelve a proponer si pide rehacer una hoja o una lección entera.
- Un módulo a la vez, y solo la parte pedida.

## 0. Ponerse en contexto

Leer siempre, antes de investigar:

1. `.claude/rules/roadmap.md` y, en `docs/roadmap/roadmap.md`, las secciones 1 a 4 y
   la ficha del módulo. La ficha es una **propuesta inicial**, no un encargo cerrado.
2. La entrada del módulo en `src/domain/lessons/stages.ts`: temario y `requires`. Con
   eso, la lista de lo que el alumno **ya sabe** y lo que **aún no** ha visto.
3. `docs/features/home.md` y los documentos de decisiones de los módulos que
   `requires` nombra y del último que se hizo (`docs/roadmap/etapa-*/`). Ahí está lo
   que el usuario ya rechazó: no se vuelve a proponer.
4. El código de dos o tres hojas o lecciones parecidas, para reutilizar sus piezas.

Se identifica el módulo por su `id`. Si el número que dijo el usuario no coincide con
el tema que nombró, se le pregunta cuál es.

## 1. Investigar

Nunca se escribe contenido de memoria. Se buscan **al menos tres fuentes
independientes** y se comparan:

- **Fiables**: temarios y cursos de conservatorios y universidades (Berklee, ABRSM,
  Open Music Theory), musictheory.net, secuencias pedagógicas (Kodály), artículos de
  investigación (Music Theory Online) y profesores con nombre. Un blog anónimo o una
  página que solo vende no decide nada.
- **Abrir la página**, no quedarse con el resumen del buscador. Si algo solo se leyó
  ahí, se dice.
- También en español: los términos cambian y se usa el que emplea un hispanohablante.

Preguntas que la investigación tiene que responder:

| Teoría | Práctica |
|---|---|
| ¿Con qué idea se empieza y en qué orden sigue? | ¿Qué errores comete quien aprende esto, y por qué? |
| ¿Qué ejemplo o comparación hace que se entienda? | ¿Con qué ejercicios los corrigen los profesores? |
| ¿Qué se suele confundir con qué? | ¿Qué se distingue de oído y qué cuesta al principio? |
| ¿Qué se puede dejar para después? | ¿Qué va antes: ver, oír, tocar o cantar? |

Donde las fuentes no coinciden, se dice en qué, qué se elige y por qué. Si no hay
evidencia de algo, también se dice.

## 2. Definir el módulo

Antes de pensar en pantallas, cuestionar lo que hay:

- **¿Es un solo módulo?** Se propone dividirlo si junta ideas que se practican por
  separado o si la teoría pasa de unas 4 hojas. Ya pasó con Silencios y
  Prolongaciones, con el 6/8 y con los Intervalos.
- **¿Va en este lugar?** ¿Usa algo que aún no se enseñó? ¿Conviene moverlo o fusionarlo?
- **¿El temario es el correcto?** Qué sobra, qué falta, qué pasa a otro módulo.
- **¿Cuántas lecciones de práctica?** Una sola si el tema es corto (Módulos 1 y 2). Si
  no, una por idea más una mixta, de 10 a 14 ejercicios cada una.

Si no hay que cambiar nada, se dice en una línea. No se inventan divisiones.

## 3. Proponer y esperar

Con los formatos de [`propuestas.md`](propuestas.md): cortos, en palabras simples y con
bocetos. Las decisiones que son del usuario van como preguntas concretas con una
recomendación. **Aquí se termina el turno**; no se adelanta código.

## 4. Cómo se enseña aquí: la teoría

- **Definir en una o dos líneas** como máximo, de frente y sin rodeos ("Un compás es un
  grupo de pulsos: como una cajita donde siempre caben los mismos"). Después se
  desarrolla.
- **Mostrar antes que explicar.** Si algo se puede ver, tocar u oír, no se escribe.
  Cada hoja tiene al menos una cosa que se toca y **cambia o suena**; lo normal es un
  interruptor, un selector o unas teclas que dejan comparar "con" y "sin".
- **Una idea por hoja**, de 1 a 4 hojas. Párrafos de una o dos líneas entre los
  elementos interactivos; nunca dos bloques de texto seguidos sin nada que hacer.
- Tono cercano, de tú, con preguntas que llevan a lo siguiente ("¿Y al acabar? Pues
  volvemos al principio 😄"). Algún emoji suelto, no uno por línea.
- **Las comparaciones**, con cosas de todos los días (cajita, pizza, manzanas).
- Cierre corto: dos o tres ✓ con lo que hay que recordar. Si el tema se presta, una
  última hoja "¡Experimenta un poco!" para jugar libremente.
- La instrucción va **al lado o encima** de lo que se toca, y el botón de escuchar,
  arriba de lo que suena.
- Los términos nuevos, resaltados; subrayado solo si al tocarlos abren su definición,
  que es **una frase**.
- Lo que aún no se enseñó no se nombra. Si es inevitable, se dice que llegará después.
- Nada obliga a interactuar para pasar de hoja.

Piezas de `src/features/home/components/theory/`: `TheoryHeading` y `RichText` (texto con
marcas y figuras en línea), `TheoryChecklist`, `TheoryBullets`, `DashedDivider`,
`DashedBox`, `InlineTip`, `RhythmDemo`, `WhiteKeys`, `NumberWheel`. El sonido, con
`useClipPlayer` y `useRhythmDemos`. Buscar siempre si ya existe antes de crear otra.

## 5. Cómo se practica aquí

- **Cada ejercicio ataca un error real** de los que salieron en la investigación. Si no
  se puede decir cuál, se quita. **Nunca se copia la plantilla del módulo anterior**: el
  usuario ya rechazó una práctica por eso.
- De menos a más, con la mecánica estable: la variación refuerza, no mete conceptos
  nuevos. Una lección no es un examen.
- El oído está presente desde la primera lección, siempre con una nota o un pulso de
  referencia. Nunca oído absoluto.
- Primero las mecánicas de `src/domain/lessons/exercise.ts`. Una **nueva** solo si
  ninguna sirve: se justifica en la propuesta y tiene que valer para más módulos.
- **Una sola respuesta cierta.** Por cada opción mala, preguntarse: "¿también podría ser
  verdad con lo que se ve o suena?". Las malas son los errores típicos, no relleno.
- **El enunciado se entiende solo**: nada de "la nota larga" si puede ser cualquiera (se
  marca en azul), ni de adivinar el compás (se escribe o se dice).
- Lo que hay que adivinar no suena ni se delata hasta corregir; lo demás suena al tocarlo.
- La corrección explica el error en una frase.
- Reintentar, saltar, "Repasar fallos" y el 80 % ya los da la app: no se rehacen.
- **Canto**: si la ficha del módulo lo marca como "Canto (candidato)", la propuesta trae
  un ejercicio de voz concreto (opcional, pocas notas, con referencia, sin importar la
  octava) y el usuario decide. Si no lo aprueba, no se incluye.

## 6. Construir

Seguir `.claude/rules/` (arquitectura, diseño, calidad). Lo visual es innegociable:
componentes de `shared/design-system/`, tokens del tema, claro y oscuro, sin truncar
texto ni animar escala. La lógica musical va en `domain/`; `music-theory/` y
`ear-training/` ya resuelven escalas, teclado e intervalos.

**Teoría**

1. Módulo sin lección todavía: su `id` pasa a `ModuleId` y `LESSON_IDS` (`stages.ts`).
   TypeScript señala el resto: `THEORY_PAGES`, los `switch` de `practice.ts` (sin
   ejercicios aún, `[]` y `null`) y su código en `domain/experience/catalogs.ts`. Un
   código ya publicado **no se cambia nunca**.
2. Una `XxxPage.tsx` por hoja, registrada en `theoryPages.ts`.
3. Si cambió el temario o la ruta: `stages.ts` (temas, `requires`), ícono en
   `features/home/labels.ts` y `exerciseGuide.ts` si algún nivel de Ejercicios lo usa.

**Práctica**

1. `domain/lessons/<tema>Practice.ts` (piezas comunes en `practiceParts.ts`): datos generados de una semilla, con plantilla
   fija por posición. Registrarla en `practice.ts` y, si se divide, en `practiceSets.ts`.
2. Una mecánica nueva: su tipo en `exercise.ts`, su vista en `components/practice/` y su
   caso en `LessonExerciseView`.
3. Tests con muchas semillas: opciones distintas y una sola cierta, nada que aún no se
   haya enseñado y cada regla musical del módulo. Añadirlo a `practice.test.ts` y, si
   lleva compases, a `meterShown.test.ts`.

## 7. Revisar antes de entregar

1. `npx jest`, `npx tsc --noEmit` y `npx eslint src`, limpios.
2. **Verlo en el navegador** (`npm run web`), a ancho de celular, en claro y en oscuro:
   `/lesson/theory?module=<id>` o `/lesson/practice?module=<id>&set=<lección>`.
   - Teoría: cada hoja entera, tocando todo lo que se puede tocar.
   - Práctica: cada posición al menos una vez, con un acierto, un fallo y su corrección.
   - Buscar texto cortado o apretado, elementos desalineados, colores con poco contraste,
     exceso de texto y errores en la consola. Lo que se vea mal se corrige antes de entregar.
3. Leer cada texto como alguien que no sabe música: ¿se entiende a la primera?
4. **Contrastar cada dato musical** con las fuentes.

Si no se pudo abrir el navegador, se dice; no se da por revisado. El sonido, la vibración
y el arrastre real los prueba el usuario en el teléfono.

## 8. Entregar y, solo si el usuario lo pide, documentar

Los dos primeros puntos se hacen **solo cuando el usuario pida actualizar la documentación**.

- `docs/roadmap/etapa-N/modulo-N.md` (misma forma que `modulo-6.md`): estado, hojas o
  tabla de ejercicios, qué dice la investigación **con enlaces**, decisiones con su fecha
  y pendientes. Lo que decide el usuario se distingue de lo que decidió Claude.
- Actualizar lo que haya quedado viejo: el estado en `.claude/rules/roadmap.md`,
  `docs/features/home.md`, el alcance en `CLAUDE.md` y, si cambió la ruta, `roadmap.md`.
- Mensaje final corto: qué quedó hecho, qué se revisó y qué no, y **qué probar en el
  teléfono**. Después de la teoría, decir que sigue la práctica, sin empezarla.
- Commit, ramas y APK, solo cuando los pida.

Si una corrección vale para **todos** los módulos, se propone añadirla a esta skill.
