# Ejercicios

## Auditivos

Entrenamiento auditivo por rondas de 10 ejercicios. Dos tipos, que se
practican por separado (el modo "Mixto" se eliminó el 2026-12-23 a pedido del usuario):

1. **Identificación de intervalo**: suenan la nota base (visible) y otra nota oculta; hay
   que decir qué intervalo forman eligiendo entre opciones que son INTERVALOS
   ("5ª justa", "3ª menor"), nunca notas.
2. **Identificación de nota**: suena la nota base y hay que encontrar cuál de tres
   candidatas está al intervalo pedido. Las opciones NO muestran su nota: son sonido, y
   pulsarlas las hace sonar tantas veces como haga falta.

Reglas de negocio clave:

- La dificultad se elige antes de empezar: **6 niveles acumulativos** (cada uno añade
  intervalos a los del anterior), con el orden que fijó el usuario el
  2026-12-23: 1) 8ª, 5ª y unísono · 2) 3ª mayor · 3) 2ª y 6ª mayores · 4) 4ª
  justa y 7ª mayor · 5) 3ª menor · 6) tritono. La 2ª, la 6ª y la 7ª menores no
  están en ningún nivel (el usuario no las pidió). Aquí el unísono y la 8ª SÍ se distinguen. Viven en
  `domain/ear-training/levels.ts`; el color de cada franja lo decide `tier`, no la UI.
- La nota base sale de las 12 tónicas y siempre en la octava 4, para que la nota más
  aguda posible (base + 8ª) caiga dentro del banco de muestras C4–C6.
- Corregir es un paso explícito: "Confirmar" solo se habilita con una opción elegida y,
  tras corregir, el MISMO botón pasa a decir "Continuar".
- **Reintentar** (2026-12-25): tras un fallo, "Reintentar" repite el mismo ejercicio
  las veces que haga falta, y "Saltar" lo deja atrás. No cambia la nota: el resumen lo
  cuenta aparte ("Corregidas al reintentar").
- **Repasar fallos** (2026-12-25, auditivos y entonación): en el resultado, sobre
  "Continuar", si hubo fallos. Trae EXACTAMENTE los mismos ejercicios, corregidos o
  no (en los módulos, en cambio, son otras preguntas del mismo tipo); en la
  entonación también los "casi". La ronda sale de una semilla y por la ruta viajan
  la semilla y las posiciones (`domain/ear-training/review.ts`). Da XP
  (`experience.md`), pero no cambia la nota ni supera el nivel. Lo que se falle en
  el repaso se puede volver a repasar.
- La barra superior sube al acertar, no al continuar (`useRoundProgress`; reglas en
  `home.md`). En la entonación un "casi" también la mueve.
- Al terminar la ronda se REEMPLAZA la pantalla del ejercicio por la de
  resultados (`exercise/summary`): aciertos, tiempo medio y repeticiones medias por
  pregunta (cuántas veces hubo que volver a oír una nota YA escuchada),
  intervalos fallados y el acierto más rápido, todo calculado en
  `domain/ear-training/roundSummary.ts`, no en la pantalla. Al corregir suena
  un efecto de acierto/error y al aparecer el resultado uno de ronda superada
  (≥ 50 %) o no superada; el corte vive en `domain/ear-training/roundOutcome.ts`
  y es el mismo que colorea el porcentaje. Ahí el "atrás" del
  sistema equivale a "Continuar"; en la ronda, en cambio, salir (flecha o
  "atrás") pide confirmación con un `ConfirmDialog`. En la raíz de las pestañas
  el "atrás" del sistema también confirma antes de cerrar la app
  (`shared/navigation/ExitConfirmation`).

## Entonación

Se escucha una referencia y se CANTA la respuesta; el micrófono detecta la
altura cantada. Dos tipos:

1. **Entonación de intervalos**: suena la nota base y hay que cantar el
   intervalo pedido, **solo ascendente**. Usa los mismos 6 niveles de
   `levels.ts`.
2. **Entonación de notas**: una SOLA tecla hace sonar a la vez 1, 2, 3 o 4
   notas y hay que cantar la de la función pedida (fundamental, 3ª, 5ª, 7ª).
   Tiene 5 niveles propios (`domain/singing/chordLevels.ts`): una nota →
   díada → tríada en estado fundamental → tríadas invertidas → cuatríadas.
   Las inversiones tienen nivel propio porque en estado fundamental la función
   coincide con la posición y se puede acertar sin oírla.

Reglas de negocio clave:

- Se califica **sin importar la octava** (una voz grave canta una octava abajo
  del piano C4–C6). Consecuencia aceptada: la 8ª justa y el unísono se aciertan
  igual, repitiendo la base.
- **Solo este nivel** (2026-12-23): en la entonación de INTERVALOS, y solo ahí,
  un nivel se practica con los anteriores (elegido por defecto) o solo con lo
  que añade. Tocar el nivel solo lo marca; el panel (`LevelScopeSheet`) sube al
  pulsar "Confirmar". El nivel 1 no lo tiene. Los auditivos son siempre acumulados, a pedido del usuario.
- **Volver a oírse** (2026-12-23): al corregir, aciertes o no, "Oír mi voz" (en la
  barra de abajo, junto a "Reintentar") reproduce la toma; encima se puede
  tocar la nota pedida para comparar. Vive en memoria
  (`domain/pitch/recording.ts`), nunca se escribe a archivo y se descarta al
  continuar. Los dos botones van en morado entero: resalta sobre los cuatro
  colores de la hoja (el neutro se perdía) sin confundirse con un resultado ni
  con el azul de "Continuar".
- **Reintento guiado** (2026-12-23): tras un fallo o un "casi", "Reintentar"
  convierte la barra en un afinador en vivo. Se corrige al mantener la nota
  1,5 s seguidos dentro de ±25 cents; la aguja lee la mediana de 250 ms (para
  no castigar el vibrato), un corte de hasta 200 ms solo pausa la cuenta y a
  los 8 s sin voz se cierra (`domain/singing/liveTuning.ts`). **No cambia la
  nota**: el resumen lo cuenta aparte ("Corregidas al reintentar"). Mientras
  escucha, las teclas se deshabilitan para no colarse en el micrófono.
- ±10 cents = perfecto (hoja morada); ±25 = afinado (verde); ±50 = "casi"
  (hoja ámbar, suena a acierto y vale MEDIO punto: 2 "casi" en 10 dejan la
  ronda en 90 %, `singingScore`); más = otra nota (roja), y la corrección dice
  QUÉ se cantó. Sobre la hoja, una barra de -50 a +50 cents centrada en la nota
  pedida (`domain/singing/tuningGauge.ts`). Todo en `domain/singing/`.
- La tecla del acorde lleva su cifrado con bajo (`C/E`; díadas `C–E`,
  `domain/singing/chordSymbol.ts`). Al corregir se cambia por un teclado
  dibujado en la app (`ChordKeyboard`, geometría en
  `domain/music-theory/keyboard.ts`): solo suenan las teclas del acorde, la
  pedida va señalada con una flecha y otra tecla hace sonar el acorde entero.
- La nota objetivo NO se puede escuchar antes de cantar; aparece al corregir.
- Sin "Confirmar": la toma se cierra sola al callar (`domain/pitch/singingTake.ts`)
  y se califica; solo hay "Continuar". La detección de altura es YIN en TS puro
  (`domain/pitch/pitchDetection.ts`).
- El micrófono es `MicButton` (`shared/design-system/`), copia del de Duolingo:
  cuadrado azul → píldora con puntos → barras con el volumen → gris hundido.
- El permiso del micrófono se pide al ELEGIR "Entonación de intervalos/notas"
  en el menú (`useMicrophoneGate`): si se niega, `MicPermissionDialog` avisa y
  no deja entrar; volver a pulsar vuelve a pedirlo. El micrófono del ejercicio
  lo sigue pidiendo por si acaso.

## Scroll

Los botones de las pantallas de Ejercicios (menú, niveles, teclas y opciones)
usan `yieldsToScroll`, como en la Librería: un arrastre que empieza sobre ellos
hace scroll (2026-12-23). En el navegador del celular eso exige además
`touch-action: pan-y` (`SCROLL_TOUCH_ACTION` en `pressGesture.ts`): por defecto
gesture-handler lo pone en `none` y la página no se desplaza.

## Unión con la ruta (2026-12-24)

Los ejercicios dan por sabidos temas que se enseñan en el Home. **Nada se
bloquea**, pero la app lo dice en tres sitios:

- **Al confirmar un nivel** del que falta ver algo en la ruta, un panel ("Antes del
  nivel 2", `PracticeAdviceSheet`) lista solo lo que falta para ESE nivel. "Practicar
  igual" entra, y ese nivel no vuelve a avisar. Entrar a un tipo de ejercicio ya no
  avisa de nada (2026-12-25): frenaba antes de ver los niveles, y el nivel 1 podía
  estar al alcance.
- **En la pantalla de niveles**, la brújula de la cabecera (`CompassIcon`, en
  vez del "?", que no gustó) abre "¿Dónde se aprende?" (`LevelModulesSheet`). Las
  filas de niveles no lo muestran (pedido del usuario).
- **En la ruta**, al completar el módulo que faltaba: "¡Ya puedes practicarlo!"
  (`PracticeMilestoneSheet`), una sola vez por nivel. Dice hasta dónde se está listo
  ("Por ahora, solo el nivel 1"; más adelante, "Ya puedes subir al nivel 2"), porque
  sin eso parecía que ya se podía con todos. Tocarlo lleva a los niveles con ese ya
  elegido. El nivel 1 de "Entonación de notas" es repetir una nota: basta el Módulo 1.

**La brújula** muestra todos los módulos que usa el ejercicio, con lo que hace falta
antes, por etapa y con los niveles que lo necesitan ("Desde el nivel 2").
Excepción a `requires`: las cuatríadas (nivel 5 de
entonación de notas) no piden las funciones armónicas, que la ruta explica antes
pero no hacen falta para oír una 7ª.

En ambos, cada módulo es un botón (sin "Próximamente" ni "Completado": el ✓ basta)
con el número y el color de su
etapa (`ModuleGuideList`): **tocarlo lleva a la ruta, a su etapa y con ese
módulo ya abierto**, aunque sea "Próximamente" (ahí se ve su temario). El puente
es `openModule` de `shared/lesson-progress/stageSelection.ts`.

Qué módulo enseña cada nivel está en `domain/lessons/exerciseGuide.ts`; lo que
hace falta antes sale de `requires` en `stages.ts`. Un módulo cuenta como visto
con su práctica completada, aunque se haya saltado la teoría. Lo ya avisado se
guarda en `shared/lesson-progress/practiceGuideStore.ts`.
