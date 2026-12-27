import type { TextStyle } from 'react-native';

/**
 * Tokens de diseño independientes del tema (no cambian entre claro y oscuro).
 * El color vive aparte, en `colors.ts`, y se resuelve por tema vía `useTheme()`.
 */

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
} as const;

export const radii = {
  /** Esquinas apenas suavizadas: recuadros que deben encajar uno con otro. */
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  pill: 999,
} as const;

/** Grosor de los bordes de tarjetas, botones y tablas. */
export const borders = {
  thin: 1,
  regular: 2,
  thick: 3,
} as const;

/** Lado de los íconos. */
export const iconSizes = {
  xs: 16,
  sm: 20,
  md: 22,
  lg: 26,
  xl: 34,
  mic: 40,
} as const;

/** Relieve (labio inferior) de los botones estilo Duolingo. */
export const elevation = {
  /** Alto del labio en reposo; al presionar se colapsa a 0. */
  buttonLip: 4,
  /** Labio de los nodos de la ruta del Home: más grueso, para que su color se lea. */
  nodeLip: 6,
  /** Labio de la ficha con el número de una parte. */
  badgeLip: 3,
} as const;

/** Medidas de controles que se repiten entre pantallas de ejercicios. */
export const controls = {
  /** Alto de la barra de progreso de una ronda. */
  progressBarHeight: 16,
  /** Ancho mínimo de las teclas grandes (nota base y nota a adivinar). */
  noteTileSize: 104,
  /** Amplitud (px) del temblor de una respuesta incorrecta. */
  shakeDistance: 6,
  /** Alto del "brillo" interior de la barra de progreso (estilo Duolingo). */
  progressShineHeight: 5,
  /** Separación del brillo respecto al borde superior del relleno. */
  progressShineInset: 3,
  /** Barras de carga de un botón: las del micrófono, en pequeño. */
  loadingBarWidth: 5,
  loadingBarGap: 3,
  loadingBarMinHeight: 6,
  loadingBarMaxHeight: 22,
  /** Interruptor: la pista y su ficha. */
  toggleWidth: 56,
  toggleHeight: 30,
  toggleThumbWidth: 26,
  /** Ficha con el número de una parte (la política, las guías). */
  numberBadgeSize: 32,
  /** Punto de una enumeración. */
  bulletSize: 7,
  /** Ícono de la sección que encabeza su guía. */
  guideIconSize: 72,
  /** Flecha de las guías: su caja, su trazo y lo que dista la punta del borde. */
  guideArrowWidth: 48,
  guideArrowHeight: 36,
  guideArrowStroke: 3,
  guideArrowTipInset: 10,
  /** Padding vertical de la cara de un botón compacto (la acción principal). */
  compactButtonPaddingY: 10,
  /** Diámetro del disco con el icono de la hoja de corrección. */
  feedbackBadgeSize: 36,
  /** Lado del botón de micrófono en reposo (cuadrado, como en Duolingo). */
  micButtonSize: 88,
  /** Ancho del botón de micrófono al escuchar (se ensancha a una píldora). */
  micButtonWideWidth: 200,
  /** Barras de volumen del micrófono: grosor y alturas mínima y máxima. */
  micBarWidth: 8,
  micBarMinHeight: 8,
  micBarMaxHeight: 40,
  /** Diámetro de los puntos del micrófono preparándose o deshabilitado. */
  micDotSize: 8,
  /** Teclado de piano: ancho máximo de una tecla blanca y alto del teclado. */
  pianoWhiteKeyMaxWidth: 44,
  pianoHeight: 148,
  /** Alto de las teclas negras respecto al de las blancas. */
  pianoBlackKeyRatio: 0.62,
  /** Labio 3D de las teclas (más fino que el de un botón: son muchas y juntas). */
  pianoKeyLip: 3,
  /** Ficha con el nombre de la nota sobre una tecla de la escala, y su aire con el borde. */
  pianoMarkerSize: 26,
  pianoMarkerInset: 8,
  pianoMarkerBorder: 2,
  /** Alto de la flecha que señala la nota pedida bajo el teclado. */
  pianoArrowSize: 28,
  /** Barra de afinación: grosor del canal y de la marca, y alto de la marca. */
  gaugeTrackHeight: 12,
  gaugeMarkerWidth: 6,
  gaugeMarkerHeight: 32,
  /** Raya fina que marca el centro exacto (0 cents). */
  gaugeTickWidth: 2,
  /** Íconos propios en la barra de pestañas y en las cabeceras. */
  appIconSize: 34,
  /** El ícono de Perfil, grande, en su pantalla. */
  profileIconSize: 96,
  /** Tope del total y del "+N" de experiencia de la cabecera: nunca se parten en dos líneas. */
  xpTextMaxWidth: 120,
  /** Recuadro de la pestaña elegida. */
  tabBoxWidth: 56,
  tabBoxHeight: 48,
  /** Cuánto baja un ícono de pestaña o de cabecera mientras se pulsa. */
  iconPressDrop: 2,
  /** Medalla de un resultado: tamaño, caída y las notas que salen al posarse. */
  rewardMedalSize: 104,
  rewardDropHeight: 120,
  rewardNoteSize: 24,
  rewardNoteReach: 120,
  /** Borde de color de la tarjeta de una cifra del resultado. */
  resultStatBorder: 3,
  /** Alto de la barra de la cabecera (sin contar la status bar). */
  headerHeight: 64,
  /** Ruta del Home: diámetro de un nodo de módulo. */
  moduleNodeSize: 76,
  /** Círculo con el número de un módulo en los paneles que llevan a la ruta. */
  guideBadgeSize: 44,
  /** Ícono propio que encabeza un panel. */
  sheetIconSize: 52,
  /** Ancho de cada botón (Teoría, Práctica) de la tarjeta de un módulo. */
  moduleCardButtonWidth: 64,
  /** Rayitas del botón de Ejercicios: una por lección (caben tres bajo el ícono). */
  lessonSegmentWidth: 8,
  lessonSegmentHeight: 5,
  /** Grosor de la línea que separa dos etapas en la ruta. */
  stageDividerStroke: 2,
  /** Ancho máximo de la columna de la ruta en pantallas anchas. */
  pathMaxWidth: 560,
  /** Lado de la punta del globo de una definición (teoría). */
  tooltipArrowSize: 16,
  /** Borde del globo de una definición (y de su punta). */
  tooltipBorder: 2,
  /** Alto de las teclas blancas dibujadas en la teoría. */
  theoryKeyHeight: 128,
  /** Grosor de la llave que une dos teclas en la teoría. */
  bracketStroke: 3,
  /** Escalera DO…SI: alto de la primera ficha y cuánto sube cada una. */
  stepTileMinHeight: 48,
  stepTileRise: 12,
  /** Ficha de una fila de nombres de nota (con o sin hueco). */
  noteCellSize: 60,
  /** Ancho mínimo de un botón de escuchar que es solo el parlante. */
  listenButtonMinWidth: 96,
  /** Rayitas de los toques bajo el metrónomo (una por toque). */
  beatMarkWidth: 36,
  beatMarkHeight: 8,
  /**
   * El compás que suena mientras se toca TAP: alto de la marca de cada pulso
   * según su fuerza, su grosor y el sitio de cada una (seis caben a lo ancho).
   */
  tapMarkStrong: 44,
  tapMarkSemiStrong: 32,
  tapMarkWeak: 20,
  tapMarkStroke: 8,
  tapMarkStep: 48,
  /** De un pulso a su mitad, cuando el ritmo lleva corcheas (un 4/4 con su indicador cabe en 360 dp). */
  tapHalfStep: 35,
  /** Ancho mínimo del botón TAP: un botón cómodo, no una franja de lado a lado. */
  tapButtonMinWidth: 200,
  /**
   * Una palabra solo en mayúsculas ("TAP") se ve más alta que el ícono de al
   * lado: su caja reserva abajo el sitio de las letras que bajan de la línea
   * (g, p, q) y nada lo ocupa. Se baja la mitad de ese hueco.
   */
  capsLabelDrop: 3,
  /** Android reserva más aire bajo la letra que encima: lo que baja el texto para quedar centrado. */
  androidTextDrop: 1.5,
  /**
   * Metrónomo de la práctica: ancho del dibujo (el alto sale de su forma,
   * ~1,24 × el ancho) y el factor de los que se comparan lado a lado.
   */
  metronomeWidth: 100,
  metronomeSmall: 0.8,
  /** Vaivén máximo del brazo a cada lado, en grados. */
  metronomeSwing: 18,
  /** Ícono de una lista de comprobación de la teoría ("Nota que: ✓ …"). */
  theoryCheckIconSize: 22,
  /** Corazón del pulso (teoría del Módulo 2). */
  pulseHeartSize: 88,
  /** Cuánto "late" el corazón: crece y vuelve (golpe débil / fuerte). */
  heartBeatScale: 1.1,
  heartAccentScale: 1.2,
  /** Distancia que recorre un "BUM" al salir del corazón. */
  bumTravel: 56,
  /** Línea del pulso (el "oxímetro"): alto, grosor de las marcas y su alto débil/fuerte. */
  pulseTraceHeight: 48,
  pulseTickWidth: 4,
  pulseTickHeight: 20,
  pulseAccentTickHeight: 44,
  pulseTraceStroke: 2,
  /**
   * Línea del pulso con figuras encima (Módulo 3: "un pulso = una negra"): la
   * figura manda, así que las marcas son más bajas que las del Módulo 2.
   */
  pulseTraceFigureSpace: 8,
  figureTraceTickHeight: 14,
  figureTraceAccentTickHeight: 24,
  /**
   * Slider de BPM (estilo Material 3): canal grueso partido por un tirador de
   * barra vertical, con un hueco a cada lado y un punto al final del canal.
   */
  sliderTrackHeight: 16,
  sliderHandleWidth: 4,
  sliderHandleHeight: 44,
  sliderHandleGap: 6,
  /** Radio de los extremos del canal que dan al tirador (los de fuera son píldora). */
  sliderInnerRadius: 4,
  sliderStopSize: 6,
  /**
   * Figuras musicales (Módulo 3): píxeles por espacio de pentagrama, la unidad
   * con la que se dibujan (la cabeza mide un espacio de alto). Grande para las
   * dos figuras de la primera hoja, mediano en la tabla y la paleta, chico en
   * la barra (donde una semicorchea solo tiene 1/16 del ancho) y en línea con
   * el texto.
   */
  figureSpaceHero: 14,
  /** Figura sola como opción de respuesta, y figuras en fila dentro de una opción. */
  figureSpaceOption: 12,
  figureSpaceRow: 10,
  figureSpaceTile: 9,
  figureSpaceBar: 8,
  figureSpaceInline: 7,
  /** Manzanas que representan una cantidad ("4 manzanas") en la teoría de figuras. */
  appleIconSize: 28,
  /** Manzana dentro de un párrafo ("Los números cuentan manzanas 🍎"). */
  appleInlineSize: 22,
  /** La pizza del detalle de cada figura, y la opacidad de la parte que no le toca. */
  pizzaSize: 128,
  pizzaFadedOpacity: 0.22,
  /**
   * Línea de duración de la teoría de figuras: alto de la fila, grosor de la
   * línea, alto de sus topes y ancho del cursor rojo que la recorre mientras
   * suena la figura (como el oxímetro del pulso).
   */
  durationLineHeight: 32,
  durationLineStroke: 2,
  durationLineTickHeight: 16,
  durationCursorWidth: 4,
  /** Corazón que se toca para revelar la respuesta ("¡Exacto! El pulso…"). */
  revealHeartDiameter: 64,
  /** Barra rítmica: alto total, grosor de la línea y alto de sus topes. */
  rhythmBarHeight: 64,
  rhythmBarStroke: 2,
  rhythmBarTickHeight: 32,
  /**
   * Margen vertical del recuadro de una figura en la barra. A lo ancho no
   * lleva: los recuadros se tocan, cada uno justo del ancho de su duración.
   */
  rhythmBarBoxInset: 1.5,
  /** Opacidad de una figura colocada mientras se arrastra (su sitio sigue a la vista). */
  dragSourceOpacity: 0.3,
  /** Lo que la copia arrastrada flota por encima del dedo, para que el dedo no la tape. */
  dragGhostLift: 12,
  /**
   * Cercanía a la barra (por arriba y por abajo) a la que la figura
   * arrastrada empieza a mostrarse en su sitio, y la distancia, mayor, a la
   * que deja de hacerlo. La diferencia evita que la vista previa parpadee
   * con el dedo en el borde.
   */
  dropEnterSlop: 16,
  dropExitSlop: 56,
  /** Lo que se mantiene pulsada una figura de la barra para quitarla (ms). */
  removeHoldMs: 450,
  /** Ancho de una ficha de figura al ordenar: caben las cinco en una fila. */
  figureCellWidth: 58,
  /** Lado mínimo de la ficha grande de una figura (la que se pregunta). */
  figureCardSize: 104,
  /**
   * Línea rítmica de la teoría de los Módulos 5 y 6 (las figuras sobre una línea, a
   * escala de su duración): píxeles por espacio, aire a los lados de la línea
   * y aire de la primera figura tras el tope de inicio, en espacios.
   */
  scoreLineSpace: 9,
  scoreLinePadding: 4,
  scoreLineHeadInset: 1.4,
  /**
   * Compases sobre la línea (Módulo 4): ancho reservado al indicador de
   * compás y aire tras cada barra antes de lo escrito (los dos en espacios),
   * y alto de la fila que cuenta los pulsos.
   */
  scoreLineMeterWidth: 3.2,
  scoreLineBarLead: 2.2,
  beatCountHeight: 24,
  /**
   * Llaves de "un compás" bajo la línea: lo que baja cada mitad de la llave,
   * lo que se aparta de cada barra, alto del texto y alto total de la fila.
   */
  barBraceDepth: 6,
  barBraceInset: 6,
  barBraceLabelHeight: 22,
  barBracesHeight: 34,
  /**
   * Línea de pulsos del selector del indicador: alto de la marca del pulso
   * fuerte, del semifuerte y de los débiles, y su grosor.
   */
  pulseMarkStrong: 30,
  pulseMarkSemiStrong: 22,
  pulseMarkWeak: 16,
  pulseMarkStroke: 3,
  /**
   * Poner barras de compás: grosor de la barra puesta, y el punto
   * que señala cada sitio donde se puede poner una.
   */
  placedBarStroke: 4,
  barSlotSize: 6,
  /**
   * Selector del indicador de compás, escrito como uno de verdad: ancho y
   * alto de cada número (lo que hay que arrastrar para pasar al siguiente)
   * y grosor de la barra que los separa.
   */
  numberWheelWidth: 88,
  numberWheelRow: 64,
  signatureBarHeight: 5,
  /** Lo que cubre la zona tocable de cada figura sobre la línea, hacia arriba y abajo. */
  scoreLineTouchSlop: 8,
  /**
   * Barra de duración bajo la línea: del alto de la barra de progreso de los
   * ejercicios, y el aire entre la pastilla de un sonido y la siguiente.
   */
  durationBarHeight: 16,
  durationBarSoundGap: 4,
  /** Separación entre la línea rítmica y su barra de duración. */
  durationBarGap: 10,
} as const;

/** Duraciones (ms) de las animaciones. Cortas y directas, nunca rebotes. */
export const motion = {
  /** Las barras de "Guardando" suben y bajan una vez. */
  loadingCycle: 1800,
  /** La ficha de un interruptor cruza al otro lado. */
  toggle: 140,
  /** La voz de muestra de la guía de Ejercicios: cada subida o bajada. */
  demoVoice: 420,
  /** Fundido de entrada de un elemento nuevo. */
  enter: 220,
  /** Salida / transición de layout. */
  exit: 140,
  /** Retardo entre elementos de una entrada escalonada. */
  stagger: 60,
  /** Medio ciclo del temblor de una respuesta incorrecta. */
  shake: 50,
  /** Avance de la barra de progreso de la ronda. */
  progress: 260,
  /** Cuánto se ve la barra ya llena antes de pasar al resultado. */
  progressHold: 160,
  /** Un segundo toque antes de esto es un doble toque, no otra decisión. */
  doubleTap: 350,
  /**
   * El detalle de una figura cambia a otra: la porción de la pizza gira hasta
   * su tamaño nuevo, la barra se acomoda y el recuadro cambia de alto.
   */
  portion: 380,
  /** Subida/bajada de la hoja inferior de corrección. */
  sheet: 220,
  /** Un panel sube desde abajo (o baja) mientras el fondo se oscurece (o se aclara). */
  panel: 300,
  /**
   * Lo que tarda una pantalla nueva en tapar a la anterior: lo que cambie
   * detrás espera a esto, o se vería saltar durante la transición.
   */
  screenCover: 350,
  /** Ensanchado del micrófono de cuadrado a píldora (y vuelta). */
  micResize: 180,
  /** Fundido del contenido del micrófono (ícono, puntos) antes/después de ensancharse. */
  micContent: 90,
  /** Recorrido de la marca de la barra de afinación hasta su lectura. */
  gauge: 420,
  /** Suavizado de las barras de volumen entre un bloque de audio y el siguiente. */
  micLevel: 80,
  /** Encendido/apagado del metrónomo: la madera se aviva o se atenúa, el brazo vuelve. */
  metronomeFade: 240,
  /** La pesa sube o baja a su sitio al cambiar de tempo. */
  metronomeWeight: 360,
  /** Latido del corazón: subida rápida y vuelta con curva de salida. */
  heartRise: 70,
  heartFall: 200,
  /** Vuelo de un "BUM" desde el corazón hasta desvanecerse. */
  bum: 650,
  /** Un globo dentro de la hoja se despliega (o se recoge) empujando lo de abajo. */
  reveal: 300,
  /** Lo que tarda una marca en cruzar la línea del pulso, a velocidad constante. */
  traceCross: 2400,
  /** Un nodo de la ruta se abre en tarjeta (o vuelve a círculo). */
  morph: 300,
  /** Cambio de color de un nodo al completar su teoría o su práctica. */
  statusChange: 520,
  /** Destello que cruza el nodo tras ese cambio. */
  shine: 700,
  /** Pausa antes de que el resultado sume lo recuperado en "Repasar fallos". */
  scoreGainDelay: 600,
  /** Cada paso del contador del resultado al sumar lo recuperado (+1). */
  scoreTick: 140,
  /** Cambio de color de la tarjeta de etapa al pasar a otra etapa. */
  stageColor: 220,
  /** Las figuras de la barra se corren a su nuevo sitio (insertar, quitar, mover). */
  figureShift: 200,
  /** El total de experiencia sube en la cabecera, y cuánto se queda el "+N" al lado. */
  xpRoll: 900,
  xpGainHold: 2600,
  /** El "+N" se recoge y la medalla vuelve a su sitio. */
  xpGainExit: 320,
  /** Resultado: caída de la medalla, vuelo de las notas y subida de los puntos. */
  rewardDrop: 340,
  rewardBurst: 900,
  rewardRoll: 700,
  /** Cada bonus: aparece su línea, y al momento el total lo suma; luego, el siguiente. */
  bonusLead: 180,
  bonusRoll: 320,
  bonusStep: 620,
  /** Retardo entre las tarjetas de un resultado: se leen una a una. */
  resultStagger: 110,
} as const;

/**
 * Breakpoints de layout (no de plataforma: web en un celular se queda por
 * debajo de `wide` y se ve igual que la app nativa — ver
 * `.claude/rules/architecture.md`, sección "Soporte web").
 */
export const breakpoints = {
  /** A partir de este ancho (px) la navegación pasa de tab bar inferior a
   *  riel lateral (`useIsWideScreen`). */
  wide: 900,
} as const;

export const navigation = {
  /** Ancho del riel lateral que reemplaza al tab bar inferior en pantallas
   *  de ancho >= `breakpoints.wide`. */
  railWidth: 88,
} as const;

/**
 * Familias tipográficas. Poppins (la misma que usa el resto del ecosistema)
 * embebida con `expo-font`: en React Native el peso NO se aplica sobre la
 * familia, cada peso es un archivo propio, así que los estilos declaran
 * `fontFamily` y nunca `fontWeight` (si no, Android sintetiza una negrita
 * falsa sobre la variante regular).
 */
export const fonts = {
  regular: 'Poppins_400Regular',
  medium: 'Poppins_500Medium',
  semibold: 'Poppins_600SemiBold',
  bold: 'Poppins_700Bold',
  extrabold: 'Poppins_800ExtraBold',
} as const;

/** Tipografía. Pesos altos para el carácter grueso de Duolingo. */
export const typography = {
  headerTitle: { fontSize: 20, fontFamily: fonts.extrabold },
  title: { fontSize: 26, fontFamily: fonts.extrabold },
  subtitle: { fontSize: 14, fontFamily: fonts.medium },
  sectionLabel: {
    fontSize: 13,
    fontFamily: fonts.extrabold,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  chip: { fontSize: 15, fontFamily: fonts.bold },
  note: { fontSize: 18, fontFamily: fonts.extrabold },
  /** Nota grande de una tecla de ejercicio (y el "?" de la nota oculta). */
  noteLarge: { fontSize: 32, fontFamily: fonts.extrabold },
  /** Enunciado de un ejercicio ("¿Cuál de estas es su 5ª justa?"). */
  question: { fontSize: 17, fontFamily: fonts.bold },
  /** Cada número de la cifra indicadora del compás ("3" sobre "4"). */
  timeSignature: { fontSize: 22, lineHeight: 24, fontFamily: fonts.extrabold },
  /** Los números grandes del selector del indicador de compás, juntos como un 3/4 escrito. */
  signatureWheel: { fontSize: 58, lineHeight: 64, fontFamily: fonts.extrabold },
  /** Cifra destacada de una estadística del resumen. */
  stat: { fontSize: 24, fontFamily: fonts.extrabold },
  /** Cifra principal del resumen de una ronda (el porcentaje de aciertos). */
  heroValue: { fontSize: 52, fontFamily: fonts.extrabold },
  /** Texto corrido de la teoría: legible, con aire entre líneas. */
  body: { fontSize: 17, lineHeight: 26, fontFamily: fonts.medium },
  /** Texto de un documento largo (la política de privacidad). */
  document: { fontSize: 16, lineHeight: 25, fontFamily: fonts.medium },
  /** Lo que se escribe en un campo: sin `lineHeight`, que descentra el texto en Android. */
  input: { fontSize: 17, fontFamily: fonts.medium },
  caption: { fontSize: 12, fontFamily: fonts.semibold },
  /** Frase de un globo de definición: corta y un poco más grande que el texto chico. */
  tooltip: { fontSize: 16, lineHeight: 22, fontFamily: fonts.semibold },
  tabLabel: { fontSize: 11, fontFamily: fonts.bold },
  /** Nombre de la nota en la ficha de una tecla (cabe en una tecla negra). */
  pianoMarker: { fontSize: 10, lineHeight: 14, fontFamily: fonts.extrabold },
} as const satisfies Record<string, TextStyle>;
