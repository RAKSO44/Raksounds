/**
 * Paleta cruda inspirada en el sistema de color de Duolingo.
 *
 * Estos son los valores "físicos" (nombres de color, no roles). Los componentes
 * NUNCA los usan directamente: consumen los roles semánticos de `colors.ts` a
 * través de `useTheme()`. Así el mismo componente sirve en claro y oscuro.
 *
 * El verde de Duolingo se reemplaza por un morado de marca (decisión de
 * Raksound), manteniendo la misma lógica de "color + labio más oscuro".
 */
export const palette = {
  // Neutros (nombres tomados del sistema de Duolingo)
  snow: '#FFFFFF',
  polar: '#F7F7F7',
  swan: '#E5E5E5',
  swanShadow: '#D4D4D4',
  hare: '#AFAFAF',
  wolf: '#777777',
  eel: '#4B4B4B',

  // Morado de marca (reemplaza al Feather Green)
  purple: '#A560E8',
  purpleShadow: '#8549BA',
  // Tints de selección: velo suave del color de marca sobre la superficie.
  // Son hex OPACOS a propósito: la cara del botón tapa el labio 3D, y un rgba
  // translúcido dejaría ver el labio oscuro a través de toda la cara.
  purpleTintLight: '#FAF5FE',
  purpleTintDark: '#33364F',
  purpleTextDark: '#CBA6F0',

  // Azul secundario (Macaw) — nivel de jerarquía por debajo del morado
  blue: '#1CB0F6',
  // Labio 3D del azul secundario (Macaw oscuro de Duolingo). Es el MISMO en
  // claro y oscuro: un labio "más claro que la cara" se ve como un borde
  // blanco y rompe el relieve.
  blueShadow: '#1899D6',
  blueTintLight: '#F1FAFE',
  blueTextLight: '#1691D4',
  blueTintDark: '#203E4D',
  blueTextDark: '#7FD0F8',

  // Verde de acierto (Feather Green de Duolingo). En Raksound NO es color de
  // marca: se reserva para "respuesta correcta" y para la dificultad más baja.
  green: '#58CC02',
  greenShadow: '#58A700',
  greenTintLight: '#F0FBE6',
  // Fondo del panel de acierto: el verde claro de Duolingo. Más presente que
  // el tint (que es un velo para superficies), sin llegar al color entero.
  greenPanel: '#DFF5C6',
  greenTextLight: '#4CA300',
  greenTintDark: '#22331C',
  greenTextDark: '#93E64D',

  // Rojo de error (Cardinal)
  red: '#FF4B4B',
  redShadow: '#E63939',
  redTintLight: '#FFF0F0',
  /** Fondo del panel de fallo, en el mismo registro que `greenPanel`. */
  redPanel: '#FFE0E1',
  redTextLight: '#E02B2B',
  redTintDark: '#3A2224',
  redTextDark: '#FF9A9A',

  // Amarillo de dificultad media (Bee)
  yellow: '#FFC800',
  yellowShadow: '#E0A800',
  yellowTintLight: '#FFF9E5',
  yellowTextLight: '#B58500',
  yellowTintDark: '#3A3016',
  yellowTextDark: '#FFD84D',
  /** Fondo del panel de "casi", en el mismo registro que `greenPanel`. */
  yellowPanel: '#FFF3C4',
  /** Texto sobre el panel ámbar: el amarillo puro no se lee sobre él. */
  yellowPanelText: '#B07B00',

  // Rosa de acento: color de una etapa de la ruta del Home (las etapas no usan
  // el morado de marca, que ya es el de la cabecera, ni el dorado del progreso).
  pink: '#E85BBF',
  pinkShadow: '#C2459C',
  pinkTintLight: '#FDF0F9',
  pinkTextLight: '#C2459C',
  pinkTintDark: '#3D2537',
  pinkTextDark: '#F5A3DC',

  // Turquesa: color de una etapa de la ruta, lejos del verde, del azul y del
  // dorado del progreso.
  teal: '#00CD9C',
  tealShadow: '#00A37C',
  tealTintLight: '#E6FAF5',
  tealTextLight: '#00936F',
  tealTintDark: '#183A33',
  tealTextDark: '#5EE6C5',

  // Más colores de etapa: ninguna repite el de otra, ni se acerca al morado de
  // marca, al dorado del progreso, al naranja; el frambuesa tira a rosa para no
  // leerse como el rojo de error.
  stageIndigo: '#5C6BE8',
  stageIndigoShadow: '#4552BF',
  stageIndigoTintLight: '#F0F2FE',
  stageIndigoTextLight: '#4552BF',
  stageIndigoTintDark: '#262C52',
  stageIndigoTextDark: '#A9B3F7',
  stageCocoa: '#B0764F',
  stageCocoaShadow: '#8C5A39',
  stageCocoaTintLight: '#FBF4EF',
  stageCocoaTextLight: '#8C5A39',
  stageCocoaTintDark: '#3A2B22',
  stageCocoaTextDark: '#DDB195',
  stageRaspberry: '#F2497D',
  stageRaspberryShadow: '#C42F5F',
  stageRaspberryTintLight: '#FEF0F4',
  stageRaspberryTextLight: '#C42F5F',
  stageRaspberryTintDark: '#40222E',
  stageRaspberryTextDark: '#FBA3BE',
  stageCyan: '#12B9CC',
  stageCyanShadow: '#0B93A3',
  stageCyanTintLight: '#E8F9FB',
  stageCyanTextLight: '#0A7F8D',
  stageCyanTintDark: '#15363D',
  stageCyanTextDark: '#6FDDE9',

  /** Fondo del panel de "perfecto": velo del morado de marca. */
  purplePanel: '#F0E2FD',

  // Naranja (Fox), solo para el recuadro de la corchea en la barra rítmica.
  orangeTintDark: '#3D2A14',

  // Velos "de panel" (más presentes que los tints) para el relleno de los
  // recuadros de la barra rítmica: sobre blanco, un tint casi no se ve.
  bluePanel: '#DDF4FF',
  pinkPanel: '#FBDDF2',
  orangePanel: '#FFE8CC',
  // Bordes de esos recuadros: a medio camino entre el color entero y el
  // fondo (blanco en claro, midnight en oscuro), para que no griten.
  blueEdgeLight: '#8DD7FA',
  greenEdgeLight: '#ABE580',
  purpleEdgeLight: '#D2AFF3',
  orangeEdgeLight: '#FFCA7F',
  pinkEdgeLight: '#F3ADDF',
  blueEdgeDark: '#17678D',
  greenEdgeDark: '#357513',
  purpleEdgeDark: '#5C3F86',
  orangeEdgeDark: '#895A12',
  pinkEdgeDark: '#7D3D71',

  // Teclado de piano dibujado en la app (corrección de entonación).
  ivory: '#FFFFFF',
  ebony: '#2B2B2B',
  ebonyEdge: '#111111',

  // Pizza de la teoría de figuras: corteza dorada, salsa, queso y pepperoni.
  crust: '#F2B256',
  crustShadow: '#C7852E',
  sauce: '#E8553E',
  cheese: '#FFD45C',
  pepperoni: '#D9382E',

  // Metrónomo dibujado en la app: nogal, escala crema, latón y acero.
  walnutLight: '#BC7A50',
  walnut: '#9C5C38',
  walnutDark: '#7A4426',
  walnutLip: '#58301A',
  cream: '#F8EBD0',
  creamShade: '#EAD5AB',
  brass: '#E8BE60',
  steelDark: '#9CA8B0',

  // Medalla de la experiencia: borde, cara, labio y reflejo dorados.
  goldRim: '#FFD84D',
  goldFace: '#FFB020',
  goldLip: '#C97A00',
  /** El dorado como texto sobre blanco: más hondo para leerse, sin llegar a marrón. */
  goldText: '#E59400',
  goldShine: 'rgba(255, 255, 255, 0.28)',

  // Íconos propios: el libro naranja (Fox) y el engranaje de acero.
  orange: '#FF9600',
  orangeShadow: '#D97A00',
  steelLight: '#D3DEE6',
  steelLightShadow: '#8FA3B0',

  // Neutros del modo oscuro de Duolingo
  midnight: '#131F24',
  slate: '#202F36',
  // Labio 3D en oscuro: un tono más claro que la superficie, porque cualquier
  // sombra más oscura se confundiría con el fondo casi negro y no se vería.
  slateEdge: '#2E3D45',
  steel: '#37464F',
  fog: '#8FA3AD',
  dim: '#5C7079',

  white: '#FFFFFF',

  /** Brillo interior de la barra de progreso: un velo claro sobre el relleno. */
  shine: 'rgba(255, 255, 255, 0.45)',
  /** Velo oscuro tras un diálogo modal. */
  scrim: 'rgba(0, 0, 0, 0.5)',
} as const;
