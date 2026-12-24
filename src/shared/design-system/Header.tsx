import { ReactNode, useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, { useAnimatedStyle, useSharedValue } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';

import { hapticPressIn, hapticTap } from '@/shared/haptics';
import { controls, spacing, typography, useTheme } from '@/shared/theme';

/** Botón de ícono en el extremo derecho de la cabecera (p. ej. ajustes). */
export interface HeaderAction {
  icon: ReactNode;
  accessibilityLabel: string;
  onPress: () => void;
}

interface HeaderProps {
  /** Ícono propio de la sección, junto al título. Solo en las pestañas. */
  icon?: ReactNode;
  title?: string;
  /** Si se pasa, la cabecera muestra una flecha de volver a su izquierda. */
  onBack?: () => void;
  /** Acción opcional pegada a la derecha. */
  action?: HeaderAction;
  /** Lo propio de la pantalla (la experiencia, la escala elegida): tras el título. */
  children?: ReactNode;
}

/**
 * Cabecera de marca (morada). Pinta también el área de la barra de estado
 * (inset superior) para que el sistema operativo no "choque" con el contenido
 * y la status bar quede del mismo color que la cabecera.
 */
export function Header({ icon, title, onBack, action, children }: HeaderProps) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const pressed = useSharedValue(0);
  const actionStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: pressed.value * controls.iconPressDrop }],
  }));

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

  const actionGesture = useMemo(
    () =>
      Gesture.Tap()
        .runOnJS(true)
        // Vibra al tocar, no al soltar: así se siente como un botón.
        .onBegin(() => {
          // eslint-disable-next-line react-hooks/immutability -- mutar .value es la API de shared values de reanimated
          pressed.value = 1;
          hapticPressIn();
        })
        .onEnd(() => action?.onPress())
        .onFinalize(() => {
          // eslint-disable-next-line react-hooks/immutability -- mutar .value es la API de shared values de reanimated
          pressed.value = 0;
        }),
    [action, pressed],
  );

  return (
    <View style={[styles.root, { backgroundColor: colors.brand, paddingTop: insets.top }]}>
      <View style={styles.bar}>
        {onBack != null && (
          <GestureDetector gesture={backGesture}>
            <View accessible accessibilityRole="button" accessibilityLabel="Volver">
              <MaterialCommunityIcons name="arrow-left" size={26} color={colors.textOnBrand} />
            </View>
          </GestureDetector>
        )}
        {icon}
        {title != null && (
          <Text style={[styles.title, { color: colors.textOnBrand }]}>{title}</Text>
        )}
        {children}
        {title == null && <View style={styles.spacer} />}
        {action != null && (
          <GestureDetector gesture={actionGesture}>
            <Animated.View
              accessible
              accessibilityRole="button"
              accessibilityLabel={action.accessibilityLabel}
              style={[styles.action, actionStyle]}
            >
              {action.icon}
            </Animated.View>
          </GestureDetector>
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
    height: controls.headerHeight,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.md,
  },
  title: {
    ...typography.headerTitle,
    flex: 1,
  },
  spacer: {
    flex: 1,
  },
  action: {
    padding: spacing.xs,
  },
});
