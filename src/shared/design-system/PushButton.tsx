import { ComponentProps, ReactNode, useCallback, useMemo } from 'react';
import { Platform, StyleProp, StyleSheet, Text, TextStyle, View, ViewStyle } from 'react-native';
import { GestureDetector } from 'react-native-gesture-handler';
import Animated, { useAnimatedStyle, useSharedValue } from 'react-native-reanimated';
import { MaterialCommunityIcons } from '@expo/vector-icons';

import { hapticPressIn } from '@/shared/haptics';

import { Spinner } from './Spinner';
import { createPressGesture, SCROLL_TOUCH_ACTION } from './pressGesture';
import {
  controls,
  elevation,
  iconSizes,
  radii,
  spacing,
  ThemeColors,
  typography,
  useTheme,
} from '@/shared/theme';

export type PushButtonVariant = 'solid' | 'selectable';

/**
 * Familia de color del botón. `brand` (morado) es la de siempre; el resto son
 * los roles semánticos que necesitan los ejercicios (acierto, error, aviso) y
 * el celeste secundario. El tono NO cambia la forma del botón, solo su color.
 */
export type PushButtonTone =
  | 'brand'
  | 'secondary'
  | 'success'
  | 'danger'
  | 'warning'
  | 'accent'
  | 'accentAlt'
  | 'accentIndigo'
  | 'accentCocoa'
  | 'accentTangerine'
  | 'accentCyan';

/** Colores que aporta cada tono, resueltos desde el tema activo. */
export interface ToneColors {
  /** Cara del botón sólido. */
  face: string;
  /** Labio 3D. */
  lip: string;
  /** Cara tenue de un `selectable` seleccionado. */
  tint: string;
  /** Texto de un `selectable` seleccionado. */
  text: string;
  /** Texto sobre la cara sólida. */
  onFace: string;
}

export { PRESS_SLOP } from './pressGesture';

type IconName = ComponentProps<typeof MaterialCommunityIcons>['name'];

interface PushButtonProps {
  /**
   * Texto de la cara. Es opcional porque hay botones que solo son un ícono
   * (las opciones sonoras de un ejercicio, que no deben delatar su nota).
   */
  label?: string;
  /** Segunda línea opcional (p. ej. el número de grado bajo la nota). */
  sublabel?: string;
  /** Ícono opcional encima del label (toma el color del texto del botón). */
  icon?: IconName;
  /**
   * Un dibujo propio en la cara (una figura musical), pintado con el color
   * que tendría el texto: así cambia con el estado igual que una etiqueta.
   */
  glyph?: (color: string) => ReactNode;
  /** Algo al final de la fila (una flecha), con el color del texto secundario. */
  trailing?: (color: string) => ReactNode;
  /** Se dispara al SOLTAR, solo si el gesto no se canceló (tap completo). */
  onPress?: () => void;
  /**
   * Se dispara en cuanto el dedo toca el botón. Para acciones que deben sentirse
   * inmediatas (una tecla de piano) en vez de esperar al soltado.
   */
  onPressIn?: () => void;
  /** Se dispara al levantar el dedo o al cancelarse el gesto. Siempre corre. */
  onPressOut?: () => void;
  /**
   * `solid` = botón "entero" de Duolingo: color fijo (aun en oscuro), sin
   * estado seleccionado. `selectable` = botón "transparente" que cambia a color
   * de marca al seleccionarse.
   */
  variant?: PushButtonVariant;
  /** Familia de color. Por defecto, el morado de marca. */
  tone?: PushButtonTone;
  /**
   * Solo aplica a `selectable`: pinta el botón del color del tono. Un `solid`
   * ya va a color entero y NO tiene estado de selección.
   */
  selected?: boolean;
  /**
   * Deshabilitado estilo Duolingo: cara gris plana, sin labio y sin gesto.
   * No es un botón "atenuado": es un botón que aún no está disponible.
   */
  disabled?: boolean;
  /**
   * Está guardando o enviando: no se puede pulsar, pero no se apaga como un
   * `disabled`. Se queda en su tono, más hondo y sin labio, con las barras de carga.
   */
  busy?: boolean;
  /** Texto mientras está `busy` ("Guardando"). */
  busyLabel?: string;
  /**
   * `center` apila label y sublabel (teclas, opciones). `spread` los reparte en
   * una fila —label a la izquierda, sublabel a la derecha—, que es la forma de
   * una fila de nivel ("NIVEL 1" / "8ª justa y 5ª justa").
   */
  align?: 'center' | 'spread';
  /**
   * Dónde va el ícono: encima del texto (por defecto) o a su izquierda, en la
   * misma fila.
   */
  iconPlacement?: 'above' | 'start';
  /**
   * `compact` reduce el alto de la cara. Es para la acción principal fija de
   * abajo, que no necesita el cuerpo de una tarjeta.
   */
  size?: 'regular' | 'compact';
  /**
   * La cara ocupa todo el alto del contenedor. Es para un botón que acompaña a
   * una columna de otros botones y debe llegar de arriba abajo: sin esto la
   * cara mide lo que su texto y el labio asomaría por todo el hueco sobrante.
   */
  fillHeight?: boolean;
  /**
   * Botón circular de este diámetro (los nodos de la ruta del Home). Mismo
   * labio, snap y háptica: solo cambia la forma.
   */
  diameter?: number;
  /**
   * Si el arrastre que empieza sobre el botón debe hacer scroll (ver
   * `createPressGesture`). Para pantallas desplazables llenas de botones.
   */
  yieldsToScroll?: boolean;
  accessibilityLabel?: string;
  minWidth?: number;
  fullWidth?: boolean;
  /** Estilo del texto (tamaño/peso). El color lo fija el botón según el tema. */
  labelStyle?: StyleProp<TextStyle>;
  style?: StyleProp<ViewStyle>;
}

/**
 * Botón estilo Duolingo con "labio" inferior 3D.
 *
 * El labio (más oscuro) mide `elevation.buttonLip` en reposo. Al presionar, la
 * cara baja exactamente esa distancia de forma **instantánea** (sin animación),
 * de modo que el labio desaparece y el botón se ve "hundido". Al soltar, la cara
 * vuelve igual de instantánea. La háptica se dispara SOLO al presionar
 * (un único golpe seco; al soltar no vibra).
 *
 * El gesto va con react-native-gesture-handler y NO con `Pressable`, porque el
 * sistema de responders de React Native concede el toque a UN solo componente a
 * la vez: con `Pressable` era imposible mantener dos botones pulsados (se veía
 * como "solo me deja tocar una nota"). Los reconocedores de gesture-handler son
 * independientes por vista, así que cada dedo maneja su propio botón y la
 * pulsación simultánea de varias notas funciona.
 */
export function PushButton({
  label: restLabel,
  sublabel: restSublabel,
  icon: restIcon,
  glyph,
  trailing,
  onPress,
  onPressIn,
  onPressOut,
  variant = 'solid',
  tone = 'brand',
  selected = false,
  disabled = false,
  busy = false,
  busyLabel,
  align = 'center',
  size = 'regular',
  iconPlacement = 'above',
  fillHeight = false,
  diameter,
  yieldsToScroll = false,
  accessibilityLabel,
  minWidth,
  fullWidth,
  labelStyle,
  style,
}: PushButtonProps) {
  const { colors } = useTheme();
  const translateY = useSharedValue(0);
  const label = busy ? (busyLabel ?? restLabel) : restLabel;
  const sublabel = busy ? undefined : restSublabel;
  const icon = busy ? undefined : restIcon;
  const isOff = disabled || busy;

  const faceAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));

  const handlePressIn = useCallback(() => {
    // Snap instantáneo hacia abajo: asignación directa, sin withTiming.
    // eslint-disable-next-line react-hooks/immutability -- mutar .value es la API de shared values de reanimated
    translateY.value = elevation.buttonLip;
    hapticPressIn();
    onPressIn?.();
  }, [translateY, onPressIn]);

  const handlePressOut = useCallback(() => {
    // Retorno instantáneo también: sin animación de "soltado" en ningún botón.
    // Sin háptica al soltar: el único golpe seco es el del press-in.
    // eslint-disable-next-line react-hooks/immutability -- mutar .value es la API de shared values de reanimated
    translateY.value = 0;
    onPressOut?.();
  }, [translateY, onPressOut]);

  const gesture = useMemo(
    () =>
      createPressGesture({
        yieldsToScroll,
        enabled: !isOff,
        onPressIn: handlePressIn,
        onPress,
        onPressOut: handlePressOut,
      }),
    [yieldsToScroll, handlePressIn, handlePressOut, onPress, isOff],
  );

  const iconStart = busy || iconPlacement === 'start';
  const hasText = (label != null && label !== '') || sublabel != null;
  const isSolid = busy || variant === 'solid';
  const isSelected = variant === 'selectable' && selected;
  const toneColors = resolveTone(tone, colors);

  // Un botón deshabilitado no es un botón atenuado: pierde el color, el relieve
  // y el gesto, como el "Continuar" de Duolingo antes de elegir respuesta.
  const faceColor = busy
    ? toneColors.lip
    : disabled
      ? colors.disabledSurface
      : isSolid
        ? toneColors.face
        : isSelected
          ? toneColors.tint
          : colors.surface;
  const lipColor =
    disabled && !busy
      ? colors.disabledSurface
      : isSolid || isSelected
        ? toneColors.lip
        : colors.surfaceShadow;
  const labelColor =
    disabled && !busy
      ? colors.disabledText
      : isSolid
        ? toneColors.onFace
        : isSelected
          ? toneColors.text
          : colors.textPrimary;
  const sublabelColor = disabled
    ? colors.disabledText
    : isSolid
      ? toneColors.onFace
      : isSelected
        ? toneColors.text
        : colors.textSecondary;
  // Un sólido no lleva borde (su color ya es la cara), pero se reserva
  // transparente para que el grosor no cambie el tamaño entre variantes.
  const borderColor = isSolid
    ? 'transparent'
    : disabled
      ? colors.disabledSurface
      : isSelected
        ? toneColors.face
        : colors.border;

  return (
    <GestureDetector gesture={gesture} touchAction={SCROLL_TOUCH_ACTION}>
      <View
        accessible
        accessibilityRole="button"
        accessibilityState={{
          selected: variant === 'selectable' ? selected : undefined,
          disabled: isOff,
          busy,
        }}
        accessibilityLabel={accessibilityLabel ?? label}
        // El lector de pantalla no distingue press-in de press-out: activar
        // equivale a un tap completo (pulsar y soltar).
        onAccessibilityTap={() => {
          if (isOff) return;
          onPressIn?.();
          onPress?.();
          onPressOut?.();
        }}
        style={[
          styles.container,
          fullWidth && styles.fullWidth,
          diameter != null && { width: diameter },
          minWidth != null && { minWidth },
          style,
        ]}
      >
        {/* Labio inferior: caja desplazada hacia abajo que asoma bajo la cara. */}
        <View
          style={[
            styles.lip,
            diameter != null && { borderRadius: diameter / 2 },
            { backgroundColor: lipColor },
          ]}
        />
        <Animated.View
          style={[
            styles.face,
            fillHeight && styles.faceFill,
            size === 'compact' && styles.faceCompact,
            diameter != null && {
              width: diameter,
              height: diameter,
              borderRadius: diameter / 2,
              padding: 0,
            },
            iconStart && styles.faceRow,
            { backgroundColor: faceColor, borderColor, borderWidth: isSolid ? 0 : 2 },
            busy && styles.faceSunk,
            faceAnimatedStyle,
          ]}
        >
          {busy && <Spinner color={labelColor} />}
          {icon != null && (
            <MaterialCommunityIcons name={icon} size={iconSizes.lg} color={labelColor} />
          )}
          {glyph?.(labelColor)}
          {/* Sin texto no hay caja de texto: con el ícono al inicio, esa caja
              vacía (flex: 1) empujaba el ícono a la izquierda en vez de centrarlo. */}
          {hasText && (
            <View
              style={[
                styles.texts,
                iconStart && styles.textsStart,
                iconStart && fullWidth && !busy && styles.textsGrow,
                align === 'spread' && styles.textsSpread,
              ]}
            >
              {label != null && label !== '' && (
                <Text
                  style={[
                    typography.chip,
                    styles.label,
                    busy && styles.busyLabel,
                    labelStyle,
                    { color: labelColor },
                  ]}
                >
                  {label}
                </Text>
              )}
              {sublabel != null && (
                <Text
                  style={[
                    styles.sublabel,
                    align === 'spread' && styles.sublabelSpread,
                    { color: sublabelColor },
                  ]}
                >
                  {sublabel}
                </Text>
              )}
            </View>
          )}
          {trailing?.(sublabelColor)}
        </Animated.View>
      </View>
    </GestureDetector>
  );
}

/**
 * Cada tono resuelve sus colores desde el tema. Se define fuera del componente
 * porque es una tabla, no estado: el tono solo elige qué roles leer.
 */
const TONES: Record<PushButtonTone, (colors: ThemeColors) => ToneColors> = {
  brand: (colors) => ({
    face: colors.brand,
    lip: colors.brandShadow,
    tint: colors.brandTint,
    text: colors.brandText,
    onFace: colors.textOnBrand,
  }),
  secondary: (colors) => ({
    face: colors.secondary,
    lip: colors.secondaryShadow,
    tint: colors.secondaryTint,
    text: colors.secondaryText,
    onFace: colors.textOnBrand,
  }),
  success: (colors) => ({
    face: colors.success,
    lip: colors.successShadow,
    tint: colors.successTint,
    text: colors.successText,
    onFace: colors.textOnBrand,
  }),
  danger: (colors) => ({
    face: colors.danger,
    lip: colors.dangerShadow,
    tint: colors.dangerTint,
    text: colors.dangerText,
    onFace: colors.textOnBrand,
  }),
  accent: (colors) => ({
    face: colors.accent,
    lip: colors.accentShadow,
    tint: colors.accentTint,
    text: colors.accentText,
    onFace: colors.textOnBrand,
  }),
  accentIndigo: (colors) => ({
    face: colors.accentIndigo,
    lip: colors.accentIndigoShadow,
    tint: colors.accentIndigoTint,
    text: colors.accentIndigoText,
    onFace: colors.textOnBrand,
  }),
  accentCocoa: (colors) => ({
    face: colors.accentCocoa,
    lip: colors.accentCocoaShadow,
    tint: colors.accentCocoaTint,
    text: colors.accentCocoaText,
    onFace: colors.textOnBrand,
  }),
  accentTangerine: (colors) => ({
    face: colors.accentTangerine,
    lip: colors.accentTangerineShadow,
    tint: colors.accentTangerineTint,
    text: colors.accentTangerineText,
    onFace: colors.textOnBrand,
  }),
  accentCyan: (colors) => ({
    face: colors.accentCyan,
    lip: colors.accentCyanShadow,
    tint: colors.accentCyanTint,
    text: colors.accentCyanText,
    onFace: colors.textOnBrand,
  }),
  accentAlt: (colors) => ({
    face: colors.accentAlt,
    lip: colors.accentAltShadow,
    tint: colors.accentAltTint,
    text: colors.accentAltText,
    onFace: colors.textOnBrand,
  }),
  warning: (colors) => ({
    face: colors.warning,
    lip: colors.warningShadow,
    tint: colors.warningTint,
    text: colors.warningText,
    // El blanco no tiene contraste sobre amarillo; ahí el texto va oscuro.
    onFace: colors.textOnWarning,
  }),
};

/**
 * Los colores de un tono en el tema activo, para piezas que no son un
 * `PushButton` pero deben ir a juego con uno (los nodos de la ruta del Home).
 */
export function resolveTone(tone: PushButtonTone, colors: ThemeColors): ToneColors {
  return TONES[tone](colors);
}

const styles = StyleSheet.create({
  container: {
    position: 'relative',
    alignSelf: 'flex-start',
  },
  fullWidth: {
    alignSelf: 'stretch',
  },
  lip: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: elevation.buttonLip,
    bottom: 0,
    borderRadius: radii.md,
  },
  face: {
    // El margen reserva el alto del labio; translateY lo ocupa al presionar.
    marginBottom: elevation.buttonLip,
    zIndex: 1,
    borderRadius: radii.md,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
  },
  // Ocupado se queda hundido: la cara ocupa el sitio del labio. Si asomara, al ser del
  // mismo color el botón parecería más alto y el texto, subido.
  faceSunk: {
    marginTop: elevation.buttonLip,
    marginBottom: 0,
  },
  faceRow: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  texts: {
    alignItems: 'center',
    gap: spacing.xs,
    // El texto manda sobre el tamaño de la caja: NUNCA se encoge (y por tanto
    // nunca se recorta ni sale con puntos suspensivos).
    flexShrink: 0,
  },
  // Junto al ícono, el texto mide lo que mide (base automática): con
  // `flex: 1` su base era 0 y, en un botón que no ocupa todo el ancho, el
  // texto se quedaba sin sitio y se partía letra por letra hacia abajo
  // (botones altísimos). Puede encogerse para envolver, nunca desaparecer.
  textsStart: {
    flexShrink: 1,
    alignItems: 'flex-start',
  },
  // A todo el ancho (filas de un menú), el texto ocupa lo que queda a la
  // derecha del ícono y el conjunto se alinea a la izquierda.
  textsGrow: {
    flexGrow: 1,
  },
  textsSpread: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  faceFill: {
    flex: 1,
  },
  faceCompact: {
    paddingVertical: controls.compactButtonPaddingY,
  },
  label: {
    textAlign: 'center',
  },
  // Junto al dibujo de carga se nota que el texto no está en el centro.
  busyLabel: {
    top: Platform.OS === 'android' ? controls.androidTextDrop : 0,
  },
  sublabel: {
    ...typography.caption,
  },
  sublabelSpread: {
    ...typography.chip,
    // En una fila, el sublabel es el dato de la derecha: se le deja repartir el
    // espacio con el título (envolviendo si hace falta, nunca recortando).
    flexShrink: 1,
    textAlign: 'right',
  },
});
