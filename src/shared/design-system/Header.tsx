import { ReactNode, useMemo } from 'react';
import { StyleProp, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, { useAnimatedStyle, useSharedValue } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';

import { hapticPressIn, hapticTap } from '@/shared/haptics';
import { controls, iconSizes, spacing, typography, useTheme } from '@/shared/theme';

/** Botón de ícono en el extremo derecho de la cabecera (p. ej. ajustes). */
export interface HeaderAction {
  icon: ReactNode;
  accessibilityLabel: string;
  onPress: () => void;
}

/** Lo que hace el ícono y el título al tocarlos. */
export type HeaderTitleAction = Omit<HeaderAction, 'icon'>;

interface HeaderProps {
  /** Ícono propio de la sección, junto al título. Solo en las pestañas. */
  icon?: ReactNode;
  title: string;
  /** Si se pasa, el ícono y el título se pueden tocar (el perfil abre su edición). */
  titleAction?: HeaderTitleAction;
  /** Si se pasa, la cabecera muestra una flecha de volver a su izquierda. */
  onBack?: () => void;
  /** Acción opcional pegada a la derecha. */
  action?: HeaderAction;
  /** Lo propio de la pantalla (la experiencia): tras el título. */
  children?: ReactNode;
}

interface HeaderButtonProps extends HeaderTitleAction {
  style: StyleProp<ViewStyle>;
  children: ReactNode;
}

/** Algo de la cabecera que se toca: baja un poco mientras se pulsa. */
function HeaderButton({ accessibilityLabel, onPress, style, children }: HeaderButtonProps) {
  const pressed = useSharedValue(0);
  const pressedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: pressed.value * controls.iconPressDrop }],
  }));
  const gesture = useMemo(
    () =>
      Gesture.Tap()
        .runOnJS(true)
        // Vibra al tocar, no al soltar: así se siente como un botón.
        .onBegin(() => {
          // eslint-disable-next-line react-hooks/immutability -- mutar .value es la API de shared values de reanimated
          pressed.value = 1;
          hapticPressIn();
        })
        .onEnd(() => onPress())
        .onFinalize(() => {
          // eslint-disable-next-line react-hooks/immutability -- mutar .value es la API de shared values de reanimated
          pressed.value = 0;
        }),
    [onPress, pressed],
  );
  return (
    <GestureDetector gesture={gesture}>
      <Animated.View
        accessible
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        style={[style, pressedStyle]}
      >
        {children}
      </Animated.View>
    </GestureDetector>
  );
}

/**
 * Cabecera de marca (morada). Pinta también el área de la barra de estado
 * (inset superior) para que el sistema operativo no "choque" con el contenido
 * y la status bar quede del mismo color que la cabecera.
 */
export function Header({ icon, title, titleAction, onBack, action, children }: HeaderProps) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();

  // Como en el resto de controles, el gesto va con gesture-handler y no con
  // Pressable (ver PushButton).
  const backGesture = useMemo(
    () =>
      Gesture.Tap()
        .runOnJS(true)
        .onEnd(() => {
          hapticTap();
          onBack?.();
        }),
    [onBack],
  );

  const heading = (
    <>
      {icon}
      <Text style={[styles.title, { color: colors.textOnBrand }]}>{title}</Text>
    </>
  );

  return (
    <View style={[styles.root, { backgroundColor: colors.brand, paddingTop: insets.top }]}>
      <View style={styles.bar}>
        {onBack != null && (
          <GestureDetector gesture={backGesture}>
            <View accessible accessibilityRole="button" accessibilityLabel="Volver">
              <MaterialCommunityIcons
                name="arrow-left"
                size={iconSizes.lg}
                color={colors.textOnBrand}
              />
            </View>
          </GestureDetector>
        )}
        {titleAction == null ? (
          heading
        ) : (
          <HeaderButton {...titleAction} style={styles.heading}>
            {heading}
          </HeaderButton>
        )}
        {children}
        {action != null && (
          <HeaderButton
            accessibilityLabel={action.accessibilityLabel}
            onPress={action.onPress}
            style={styles.action}
          >
            {action.icon}
          </HeaderButton>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    width: '100%',
  },
  bar: {
    // Mínimo y no fijo: un nombre largo ocupa dos líneas, nunca se corta.
    minHeight: controls.headerHeight,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.md,
  },
  heading: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  title: {
    ...typography.headerTitle,
    flex: 1,
  },
  action: {
    padding: spacing.xs,
  },
});
