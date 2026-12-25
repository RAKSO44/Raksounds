# Home — ruta de aprendizaje

**Módulo 1 (Las notas musicales)** y **Módulo 2 (Pulso y tempo)** de la
Etapa 0, y **Módulo 3 (Figuras musicales)**, **Módulo 4 (Compases y
métrica)**, **Módulo 5 (Silencios)** y **Módulo 6
(Prolongaciones)** de la Etapa 1, y **Módulo 16 (El compás de 6/8)** de la
Etapa 4. La ruta tiene 40 módulos en 8 etapas (0 a 7). Documento de partida y decisiones en `docs/roadmap/etapa-0/` (las
decisiones de `modulos-1-2.md` prevalecen sobre la especificación) y
`docs/roadmap/etapa-1/modulo-3.md`, `modulo-4.md`, `modulo-5.md`,
`modulo-6.md` y `docs/roadmap/etapa-4/modulo-16.md`.

- Las etapas y módulos de la ruta viven en `domain/lessons/stages.ts`. Arriba
  hay UNA sola tarjeta fija (`StageBanner`) con la etapa en curso; entre etapas,
  una línea con su título (`StageDivider`), y al llegar arriba la tarjeta cambia
  de texto y color (`useStageScroll`). Tocarla abre OTRA pantalla (ruta
  `/stages`, `StagesScreen`, con la transición normal) con la lista de etapas;
  la actual va seleccionada "transparente" (cara tenue + borde de su color,
  como un `selectable`). Elegir una vuelve atrás y el Home salta a esa etapa
  (`stageSelection.ts` hace de puente). Sin animación de expansión. La última
  etapa con la que se interactuó (elegirla en la lista o tocar uno de sus
  módulos; desplazarse no cuenta) se guarda en MMKV y la app abre en ella. Cada
  etapa tiene su color (`stageTone`: turquesa, azul, verde, cacao, índigo, rosa, mandarina y cian) en su
  tarjeta, nodos y botones. **Ningún color se repite entre etapas** (pedido
  del usuario): una etapa nueva necesita un tono nuevo. Nunca el morado de la
  cabecera ni el dorado del progreso; tampoco un naranja amarillento (se
  confunde con el dorado) ni el rojo (se lee como error). Dos etapas seguidas
  tienen que distinguirse de un vistazo: la 6 era frambuesa, casi igual que el
  rosa de la 5, y pasó a mandarina (pedido del usuario, 2026-12-24).
- Cada módulo es un círculo con su título al lado (`ModuleRow`); al tocarlo, el
  mismo círculo se estira (ancho y alto, nunca escala) hasta una tarjeta con su
  temario y DOS botones: **Teoría** (libro) y **Ejercicios** (pesa). Abrir uno
  cierra el otro; tocar el temario lo devuelve a círculo. Al entrar a una
  lección se cierra solo, pero cuando la lección ya lo tapa
  (`motion.screenCover`): antes se veía saltar la ruta detrás.
- La cabecera es igual que la de Ejercicios: ícono, "Ruta" y la experiencia
  (2026-12-24; el engranaje pasó a Librería). "Ruta de aprendizaje" es el
  nombre accesible de la pestaña. Su ícono es un
  mapa (`MapIcon`, dibujo propio), no una casita (pedido del 2026-12-23; el camino con marcador,
  `map-marker-path`, no gustó: eran trazos finos junto a dos íconos macizos).
- Un módulo **"Próximamente"** (sin teoría ni ejercicios todavía: los que no
  tienen lección y también los Patrones rítmicos 1 y 2) sale neutro, sin el
  color de su etapa y con "Próximamente" bajo el título. Desde el 2026-12-09
  se abre igual que los demás para ver su temario; el aviso "Próximamente"
  sale recién al pulsar su Teoría o sus Ejercicios. En un módulo con solo una
  de las dos partes, solo la que falta avisa.
- **NADA SE BLOQUEA**: se entra a cualquier módulo, teoría o práctica en
  cualquier orden. El progreso solo se indica: teoría leída → labio dorado;
  práctica completada (≥ 80 %: 12/15, 9/11; en los que se dividen, todas sus lecciones) → cara dorada; en la tarjeta, cada botón se
  vuelve dorado. El cambio se anima al volver al Home (color + un destello
  que cruza el nodo, `useStatusTransition`), nunca a escondidas.
- Al completar el módulo que faltaba para un ejercicio de la otra sección, sale
  "¡Ya puedes practicarlo!" una sola vez (`usePracticeMilestone`), cuando el
  módulo ya terminó de volverse dorado. Ver `docs/features/exercises.md`.
- Teoría: una o más hojas (el Módulo 3 tiene 4, el 4 tiene 3, el 5 tiene 2 y el 6 tiene 3) que se pasan con ← n/total → (el ✓ final la marca como
  leída); nada obliga a interactuar para avanzar. Los términos destacados
  (`RichText`) y los títulos de tabla abren una definición (`TooltipHost`):
  globo sin color (superficie + borde, como Duolingo) con UNA frase corta,
  del ancho que pide esa frase y centrado bajo el término.
- Salir de la teoría (pedido el 2026-12-09): el gesto de "atrás" del sistema
  (botón de Android, deslizar en iOS, "atrás" del navegador) pasa a la hoja
  anterior; en la primera hoja pregunta "¿Salir del módulo?". La flecha de la
  cabecera pregunta siempre, en cualquier hoja. El ✓ final sale sin
  preguntar. Lo hace `useBackGesture` (`shared/navigation/`, con variante
  `.web.ts` que apila una entrada "guardia" en el historial).
- Práctica: ejercicios generados de una semilla, plantilla fija por módulo
  (Módulo 1: 15; Módulo 2: 11 — no hace falta llegar a 15 ni repetir un
  tipo de ejercicio que ya salió; `practiceLength`).
  Reglas en `domain/lessons/progress.ts`; guardado en
  `shared/lesson-progress/progressStore.ts`.
- **Corregir un fallo** (2026-12-25, pedido del usuario; igual en todas las
  prácticas y lecciones): tras fallar, "Reintentar" repite el MISMO ejercicio ahí
  mismo, las veces que haga falta. Es opcional: "Continuar" sigue sin corregir, y a
  mitad de un reintento está "Saltar". Los fallos ya no vuelven solos al final: la
  tanda dura siempre lo mismo.
- **"Repasar fallos"**: en el resultado, sobre "Continuar", si hubo fallos. Los
  trae TODOS, corregidos o no, con otras preguntas (`generateReview`), y ahí también
  se puede reintentar o saltar. No es un intento nuevo (`recordReview`).
- **Completar**: 80 % de ejercicios resueltos, contando los corregidos (en el
  momento o en el repaso). Es la misma regla para prácticas y lecciones. El
  resultado dice "Resueltos" y, aparte, "A la primera", que es lo que guarda
  "Tu mejor". La mixta no se completa.
- **Barra superior** (`useRoundProgress`, también en la sección Ejercicios): sube al
  COMPROBAR una respuesta correcta, como en Duolingo. Un fallo no la mueve hasta
  corregirlo o dejarlo atrás. Siempre se ve llena: si el último queda fallado, se
  llena y entonces sale el resultado.
- **Práctica por lecciones** (Módulos 3 a 6 y 16, desde el 2026-12-22): un módulo puede
  dividir su práctica en lecciones más una mixta (`domain/lessons/practiceSets.ts`).
  Ejercicios abre entonces un panel (`PracticeSetSheet`) con la que toca ya
  elegida; todas se pueden abrir y repetir. La práctica del módulo
  se completa con todas sus lecciones. Un módulo sin dividir entra directo.
- Los ejercicios son DATOS (`domain/lessons/exercise.ts`): mecánicas `choice`,
  `clip-choice` (cada opción es un sonido), `tempo-choice` (cada opción es
  un pulso sin fin), `sequence` (ordenar tocando o arrastrando,
  `domain/lessons/sequenceBoard.ts`), `pick` (marcar los sonidos que van
  juntos), `tap` (4 toques libres sobre un pulso continuo, en golpes
  seguidos, `judgeTapsOnPulse` en `domain/lessons/tapSync.ts`; con `accents`,
  solo en los pulsos fuertes; con `pattern`, un ritmo escrito, callando en sus
  silencios y en lo que se prolonga, también a mitad de pulso si lleva corcheas), `silence` (silenciar las notas que no suenan), `tie` (ligar las que suenan como una), `fill-bar` (llenar la barra rítmica o un compás,
  `judgeFilledBar`) y `place-bars` (poner las barras de compás). Una opción o
  ficha puede ser una figura escrita (`notation`) en vez de texto. Los
  estímulos son `Clip`s; los hace sonar `useClipPlayer` (piano para notas,
  metrónomo para golpes, y notas de duración EXACTA para las figuras:
  `rhythm`, `IAudioPlayer.playTimed`).
- **El metrónomo de la práctica es `Metronome`** (`features/home/components/`),
  dibujado con `react-native-svg` como un objeto real pero limpio: pirámide
  de nogal con labio 3D, escala crema con una línea central tenue, brazo de
  acero que llega a un extremo con cada golpe y pesa de latón a la altura de
  su BPM (más arriba = más lento, `metronomeWeightPosition`; a media altura
  mientras el tempo es la pregunta). La placa dice solo el número o "?".
  Encendido/apagado es un fundido corto: apagado = madera atenuada; al cambiar de tempo el
  brazo sigue su vaivén sin saltos.
  Los pulsos de los ejercicios NUNCA se cortan solos: el usuario los enciende
  y apaga (`useMetronomes`, uno sonando a la vez); en "tocar con el pulso"
  arranca solo y no se apaga.
- **Toda tecla que suena en pantalla se puede pulsar junto a otras y suenan a
  la vez** (`playNote`: una nota suelta no corta nada). Toda nota visible
  suena al tocarla, salvo la que hay que adivinar hasta corregir.
- El metrónomo (`IMetronome`) programa cada golpe en el reloj de audio, nunca
  con `setTimeout`: así se puede calificar un toque contra el golpe real.
