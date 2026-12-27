import { palette } from './palette';

/**
 * Roles de color semánticos. Cada tema (claro/oscuro) define los mismos roles,
 * de modo que los componentes solo conocen el rol ("brand", "surface") y nunca
 * el valor concreto ni el tema activo.
 */
export interface ThemeColors {
  /** Fondo de pantalla. */
  background: string;
  /** Superficie de tarjetas y botones "transparentes" en reposo. */
  surface: string;
  /** Labio inferior 3D de los botones neutros (efecto Duolingo). */
  surfaceShadow: string;
  /** Bordes y separadores. */
  border: string;

  textPrimary: string;
  textSecondary: string;
  /** Texto sobre el color de marca (siempre legible). */
  textOnBrand: string;
  /** Texto sobre el amarillo de dificultad: el blanco ahí no tiene contraste. */
  textOnWarning: string;

  /** Color de marca (morado). Cara de los botones sólidos y del header. */
  brand: string;
  /** Labio inferior 3D de los botones de marca. */
  brandShadow: string;
  /** Fondo tenue de un selector "transparente" cuando está seleccionado. */
  brandTint: string;
  /** Texto de un selector seleccionado. */
  brandText: string;

  /** Acento secundario (jerarquía por debajo de la marca). */
  secondary: string;
  /** Labio inferior 3D de los botones secundarios. */
  secondaryShadow: string;
  /** Fondo tenue de una opción secundaria seleccionada. */
  secondaryTint: string;
  /** Texto de una opción secundaria seleccionada. */
  secondaryText: string;

  /** Acierto (verde). Respuesta correcta y dificultad baja. */
  success: string;
  successShadow: string;
  successTint: string;
  successText: string;

  /** Error (rojo). Respuesta incorrecta y dificultad alta. */
  danger: string;
  dangerShadow: string;
  dangerTint: string;
  dangerText: string;

  /** Corazón del pulso (teoría del Módulo 2): sus "BUM" y su línea. */
  heart: string;
  /**
   * Lo que PROLONGA un sonido (teoría del Módulo 6): el puntillo, la
   * ligadura, lo que suman en la barra de duración y su botón encendido.
   */
  prolongation: string;
  prolongationShadow: string;
  prolongationTint: string;
  prolongationText: string;
  /** Manzanas que cuentan cantidades (teoría del Módulo 3): cuerpo, labio, hoja, rabo y brillo. */
  apple: string;
  appleShadow: string;
  appleLeaf: string;
  appleStem: string;
  appleShine: string;
  /** La pizza de la teoría de figuras (la "unidad entera" repartida). */
  pizzaCrust: string;
  pizzaCrustShadow: string;
  pizzaSauce: string;
  pizzaCheese: string;
  pizzaPepperoni: string;
  pizzaBasil: string;

  /**
   * Color propio de cada figura en la barra rítmica (Módulo 3): el borde
   * suave de su recuadro y el velo que pinta lo que ocupa. Cada figura con el suyo, para distinguirlas de un
   * vistazo.
   */
  figureWholeEdge: string;
  figureWholeTint: string;
  figureHalfEdge: string;
  figureHalfTint: string;
  figureQuarterEdge: string;
  figureQuarterTint: string;
  figureEighthEdge: string;
  figureEighthTint: string;
  figureSixteenthEdge: string;
  figureSixteenthTint: string;

  /** Acento (rosa). Un color más para distinguir las etapas de la ruta. */
  accent: string;
  accentShadow: string;
  accentTint: string;
  accentText: string;

  /** Acento alternativo (turquesa). Otro color más para las etapas de la ruta. */
  accentAlt: string;
  accentAltShadow: string;
  accentAltTint: string;
  accentAltText: string;

  /** Más acentos, uno por etapa de la ruta: índigo, cacao, mandarina y cian. */
  accentIndigo: string;
  accentIndigoShadow: string;
  accentIndigoTint: string;
  accentIndigoText: string;
  accentCocoa: string;
  accentCocoaShadow: string;
  accentCocoaTint: string;
  accentCocoaText: string;
  accentTangerine: string;
  accentTangerineShadow: string;
  accentTangerineTint: string;
  accentTangerineText: string;
  accentCyan: string;
  accentCyanShadow: string;
  accentCyanTint: string;
  accentCyanText: string;

  /** Aviso (amarillo). Dificultad intermedia. */
  warning: string;
  warningShadow: string;
  warningTint: string;
  warningText: string;

  /** Pista de un interruptor apagado y su labio. */
  toggleOff: string;
  toggleOffShadow: string;

  /** Cara de un botón deshabilitado (gris plano, sin relieve). */
  disabledSurface: string;
  /** Texto de un botón deshabilitado. */
  disabledText: string;
  /** Canal vacío de la barra de progreso de una ronda. */
  progressTrack: string;
  /** Brillo interior del relleno de la barra de progreso. */
  progressShine: string;

  /**
   * Colores de RESULTADO: la hoja de corrección de un ejercicio y las etiquetas
   * de intervalo del resumen. A diferencia del resto de tints, son IDÉNTICOS en
   * claro y oscuro: el verde de acierto y el rojo de fallo son un dato que hay
   * que reconocer de un vistazo, no una superficie que deba adaptarse al tema.
   */
  resultSuccess: string;
  resultSuccessText: string;
  resultDanger: string;
  resultDangerText: string;
  /** "Casi": la nota correcta pero desafinada. Ámbar, para no desanimar. */
  resultWarning: string;
  resultWarningText: string;
  /** "Perfecto": afinación clavada. Morado de marca. */
  resultPerfect: string;
  resultPerfectText: string;

  /**
   * Teclado de piano. Las teclas blancas siguen siendo claras en oscuro: un
   * piano con teclas "blancas" grises oscuras ya no se lee como piano.
   */
  pianoWhiteKey: string;
  pianoWhiteKeyEdge: string;
  pianoBlackKey: string;
  pianoBlackKeyEdge: string;
  /**
   * Ficha sobre una tecla de la escala (Librería). Igual en los dos temas,
   * porque las teclas son claras en ambos: la tónica en morado entero y el
   * resto en morado tenue con borde de marca.
   */
  pianoMarkerRoot: string;
  pianoMarkerRootText: string;
  pianoMarker: string;
  pianoMarkerBorder: string;
  pianoMarkerText: string;
  /**
   * Texto sobre una tecla blanca. Oscuro en los DOS temas: la tecla sigue
   * siendo clara en oscuro, y un texto del tema (claro) no se leería encima.
   */
  pianoKeyText: string;
  pianoKeyTextMuted: string;

  /**
   * Metrónomo de la práctica: madera con un degradado suave (luz por la
   * izquierda), escala crema con su tinta, pesa y eje de latón y brazo de acero.
   * Iguales en los dos temas: como el piano, debe leerse como el objeto real.
   */
  metronomeWoodLight: string;
  metronomeWood: string;
  metronomeWoodDark: string;
  metronomeLip: string;
  metronomeScale: string;
  metronomeScaleShade: string;
  metronomeBrass: string;
  metronomeSteelDark: string;

  /** Medalla de la experiencia (`XpMedal`). Igual en los dos temas: es un objeto. */
  xpMedalRim: string;
  xpMedalFace: string;
  xpMedalLip: string;
  xpMedalShine: string;
  xpMedalNote: string;
  /** Dorado de la experiencia sobre el morado de marca (cifras y destellos). */
  xpOnBrand: string;
  /** El mismo dorado como texto sobre el fondo de la pantalla. */
  xpText: string;

  /** Tonos de los íconos propios (`AppIcons`) que no son de ningún otro rol. */
  iconOrange: string;
  iconOrangeShade: string;
  iconSteel: string;
  iconSteelShade: string;

  /** Velo oscuro tras un diálogo modal. */
  scrim: string;

  /** Barra de navegación inferior. */
  tabBar: string;
  tabBarBorder: string;
  tabInactive: string;
  /** Recuadro de la pestaña elegida: su velo y su borde. */
  tabSelected: string;
  tabSelectedBorder: string;
}

export const lightColors: ThemeColors = {
  background: palette.snow,
  surface: palette.white,
  surfaceShadow: palette.swan,
  border: palette.swan,

  textPrimary: palette.eel,
  textSecondary: palette.wolf,
  textOnBrand: palette.white,
  textOnWarning: palette.eel,

  brand: palette.purple,
  brandShadow: palette.purpleShadow,
  brandTint: palette.purpleTintLight,
  brandText: palette.purpleShadow,

  secondary: palette.blue,
  secondaryShadow: palette.blueShadow,
  secondaryTint: palette.blueTintLight,
  secondaryText: palette.blueTextLight,

  success: palette.green,
  successShadow: palette.greenShadow,
  successTint: palette.greenTintLight,
  successText: palette.greenTextLight,

  heart: palette.red,
  apple: palette.red,
  appleShadow: palette.redShadow,
  appleLeaf: palette.green,
  appleStem: palette.walnut,
  appleShine: palette.shine,
  pizzaCrust: palette.crust,
  pizzaCrustShadow: palette.crustShadow,
  pizzaSauce: palette.sauce,
  pizzaCheese: palette.cheese,
  pizzaPepperoni: palette.pepperoni,
  pizzaBasil: palette.green,
  danger: palette.red,
  dangerShadow: palette.redShadow,
  dangerTint: palette.redTintLight,
  dangerText: palette.redTextLight,
  prolongation: palette.red,
  prolongationShadow: palette.redShadow,
  prolongationTint: palette.redTintLight,
  prolongationText: palette.redTextLight,

  figureWholeEdge: palette.blueEdgeLight,
  figureWholeTint: palette.bluePanel,
  figureHalfEdge: palette.greenEdgeLight,
  figureHalfTint: palette.greenPanel,
  figureQuarterEdge: palette.purpleEdgeLight,
  figureQuarterTint: palette.purplePanel,
  figureEighthEdge: palette.orangeEdgeLight,
  figureEighthTint: palette.orangePanel,
  figureSixteenthEdge: palette.pinkEdgeLight,
  figureSixteenthTint: palette.pinkPanel,

  accent: palette.pink,
  accentShadow: palette.pinkShadow,
  accentTint: palette.pinkTintLight,
  accentText: palette.pinkTextLight,

  accentAlt: palette.teal,
  accentAltShadow: palette.tealShadow,
  accentAltTint: palette.tealTintLight,
  accentAltText: palette.tealTextLight,

  accentIndigo: palette.stageIndigo,
  accentIndigoShadow: palette.stageIndigoShadow,
  accentIndigoTint: palette.stageIndigoTintLight,
  accentIndigoText: palette.stageIndigoTextLight,

  accentCocoa: palette.stageCocoa,
  accentCocoaShadow: palette.stageCocoaShadow,
  accentCocoaTint: palette.stageCocoaTintLight,
  accentCocoaText: palette.stageCocoaTextLight,

  accentTangerine: palette.stageTangerine,
  accentTangerineShadow: palette.stageTangerineShadow,
  accentTangerineTint: palette.stageTangerineTintLight,
  accentTangerineText: palette.stageTangerineTextLight,

  accentCyan: palette.stageCyan,
  accentCyanShadow: palette.stageCyanShadow,
  accentCyanTint: palette.stageCyanTintLight,
  accentCyanText: palette.stageCyanTextLight,

  warning: palette.yellow,
  warningShadow: palette.yellowShadow,
  warningTint: palette.yellowTintLight,
  warningText: palette.yellowTextLight,

  toggleOff: palette.swan,
  toggleOffShadow: palette.swanShadow,

  disabledSurface: palette.swan,
  disabledText: palette.hare,
  progressTrack: palette.swan,
  progressShine: palette.shine,

  resultSuccess: palette.greenPanel,
  resultSuccessText: palette.greenTextLight,
  resultDanger: palette.redPanel,
  resultDangerText: palette.redTextLight,
  resultWarning: palette.yellowPanel,
  resultWarningText: palette.yellowPanelText,
  resultPerfect: palette.purplePanel,
  resultPerfectText: palette.purpleShadow,

  pianoWhiteKey: palette.ivory,
  pianoWhiteKeyEdge: palette.swanShadow,
  pianoBlackKey: palette.ebony,
  pianoBlackKeyEdge: palette.ebonyEdge,
  pianoMarkerRoot: palette.purple,
  pianoMarkerRootText: palette.ivory,
  pianoMarker: palette.purplePanel,
  pianoMarkerBorder: palette.purple,
  pianoMarkerText: palette.purpleShadow,
  pianoKeyText: palette.eel,
  pianoKeyTextMuted: palette.wolf,
  metronomeWoodLight: palette.walnutLight,
  metronomeWood: palette.walnut,
  metronomeWoodDark: palette.walnutDark,
  metronomeLip: palette.walnutLip,
  metronomeScale: palette.cream,
  metronomeScaleShade: palette.creamShade,
  metronomeBrass: palette.brass,
  metronomeSteelDark: palette.steelDark,

  xpMedalRim: palette.goldRim,
  xpMedalFace: palette.goldFace,
  xpMedalLip: palette.goldLip,
  xpMedalShine: palette.goldShine,
  xpMedalNote: palette.white,
  xpOnBrand: palette.goldRim,
  xpText: palette.goldText,

  iconOrange: palette.orange,
  iconOrangeShade: palette.orangeShadow,
  iconSteel: palette.steelLight,
  iconSteelShade: palette.steelLightShadow,

  scrim: palette.scrim,

  tabBar: palette.white,
  tabBarBorder: palette.swan,
  tabInactive: palette.hare,
  tabSelected: palette.purpleTintLight,
  tabSelectedBorder: palette.purpleEdgeLight,
};

export const darkColors: ThemeColors = {
  background: palette.midnight,
  surface: palette.slate,
  surfaceShadow: palette.slateEdge,
  border: palette.steel,

  textPrimary: palette.white,
  textSecondary: palette.fog,
  textOnBrand: palette.white,
  textOnWarning: palette.eel,

  // El morado de marca se mantiene idéntico en oscuro (botones "enteros").
  brand: palette.purple,
  brandShadow: palette.purpleShadow,
  brandTint: palette.purpleTintDark,
  brandText: palette.purpleTextDark,

  secondary: palette.blue,
  secondaryShadow: palette.blueShadow,
  secondaryTint: palette.blueTintDark,
  secondaryText: palette.blueTextDark,

  // Los colores "enteros" (cara de botón sólido) no cambian en oscuro, igual
  // que la marca: lo que se adapta son los tints y los textos sobre superficie.
  success: palette.green,
  successShadow: palette.greenShadow,
  successTint: palette.greenTintDark,
  successText: palette.greenTextDark,

  heart: palette.red,
  apple: palette.red,
  appleShadow: palette.redShadow,
  appleLeaf: palette.green,
  appleStem: palette.walnut,
  appleShine: palette.shine,
  pizzaCrust: palette.crust,
  pizzaCrustShadow: palette.crustShadow,
  pizzaSauce: palette.sauce,
  pizzaCheese: palette.cheese,
  pizzaPepperoni: palette.pepperoni,
  pizzaBasil: palette.green,
  danger: palette.red,
  dangerShadow: palette.redShadow,
  dangerTint: palette.redTintDark,
  dangerText: palette.redTextDark,
  prolongation: palette.red,
  prolongationShadow: palette.redShadow,
  prolongationTint: palette.redTintDark,
  prolongationText: palette.redTextDark,

  figureWholeEdge: palette.blueEdgeDark,
  figureWholeTint: palette.blueTintDark,
  figureHalfEdge: palette.greenEdgeDark,
  figureHalfTint: palette.greenTintDark,
  figureQuarterEdge: palette.purpleEdgeDark,
  figureQuarterTint: palette.purpleTintDark,
  figureEighthEdge: palette.orangeEdgeDark,
  figureEighthTint: palette.orangeTintDark,
  figureSixteenthEdge: palette.pinkEdgeDark,
  figureSixteenthTint: palette.pinkTintDark,

  accent: palette.pink,
  accentShadow: palette.pinkShadow,
  accentTint: palette.pinkTintDark,
  accentText: palette.pinkTextDark,

  accentAlt: palette.teal,
  accentAltShadow: palette.tealShadow,
  accentAltTint: palette.tealTintDark,
  accentAltText: palette.tealTextDark,

  accentIndigo: palette.stageIndigo,
  accentIndigoShadow: palette.stageIndigoShadow,
  accentIndigoTint: palette.stageIndigoTintDark,
  accentIndigoText: palette.stageIndigoTextDark,

  accentCocoa: palette.stageCocoa,
  accentCocoaShadow: palette.stageCocoaShadow,
  accentCocoaTint: palette.stageCocoaTintDark,
  accentCocoaText: palette.stageCocoaTextDark,

  accentTangerine: palette.stageTangerine,
  accentTangerineShadow: palette.stageTangerineShadow,
  accentTangerineTint: palette.stageTangerineTintDark,
  accentTangerineText: palette.stageTangerineTextDark,

  accentCyan: palette.stageCyan,
  accentCyanShadow: palette.stageCyanShadow,
  accentCyanTint: palette.stageCyanTintDark,
  accentCyanText: palette.stageCyanTextDark,

  warning: palette.yellow,
  warningShadow: palette.yellowShadow,
  warningTint: palette.yellowTintDark,
  warningText: palette.yellowTextDark,

  toggleOff: palette.steel,
  toggleOffShadow: palette.slateEdge,

  disabledSurface: palette.steel,
  disabledText: palette.dim,
  progressTrack: palette.steel,
  progressShine: palette.shine,

  resultSuccess: palette.greenPanel,
  resultSuccessText: palette.greenTextLight,
  resultDanger: palette.redPanel,
  resultDangerText: palette.redTextLight,
  resultWarning: palette.yellowPanel,
  resultWarningText: palette.yellowPanelText,
  resultPerfect: palette.purplePanel,
  resultPerfectText: palette.purpleShadow,

  pianoWhiteKey: palette.swan,
  pianoWhiteKeyEdge: palette.hare,
  pianoBlackKey: palette.ebony,
  pianoBlackKeyEdge: palette.ebonyEdge,
  pianoMarkerRoot: palette.purple,
  pianoMarkerRootText: palette.ivory,
  pianoMarker: palette.purplePanel,
  pianoMarkerBorder: palette.purple,
  pianoMarkerText: palette.purpleShadow,
  pianoKeyText: palette.eel,
  pianoKeyTextMuted: palette.wolf,
  metronomeWoodLight: palette.walnutLight,
  metronomeWood: palette.walnut,
  metronomeWoodDark: palette.walnutDark,
  metronomeLip: palette.walnutLip,
  metronomeScale: palette.cream,
  metronomeScaleShade: palette.creamShade,
  metronomeBrass: palette.brass,
  metronomeSteelDark: palette.steelDark,

  xpMedalRim: palette.goldRim,
  xpMedalFace: palette.goldFace,
  xpMedalLip: palette.goldLip,
  xpMedalShine: palette.goldShine,
  xpMedalNote: palette.white,
  xpOnBrand: palette.goldRim,
  xpText: palette.goldRim,

  iconOrange: palette.orange,
  iconOrangeShade: palette.orangeShadow,
  iconSteel: palette.steelLight,
  iconSteelShade: palette.steelLightShadow,

  scrim: palette.scrim,

  tabBar: palette.midnight,
  tabBarBorder: palette.steel,
  tabInactive: palette.dim,
  tabSelected: palette.purpleTintDark,
  tabSelectedBorder: palette.purpleEdgeDark,
};
