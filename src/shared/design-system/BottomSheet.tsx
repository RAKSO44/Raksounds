import { ReactNode, useCallback, useRef } from 'react';
import {
  LayoutChangeEvent,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
} from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import Animated, {
  Easing,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

// Por archivo y no por el barrel: `shared/navigation` usa este módulo.
import { useHardwareBack } from '@/shared/navigation/useHardwareBack';
import { controls, motion, radii, spacing, typography, useTheme } from '@/shared/theme';

import { PushButton, PushButtonTone } from './PushButton';

const SLIDE = { duration: motion.panel, easing: Easing.out(Easing.cubic) };
/** El fondo cambia a ritmo constante: con la curva del panel, casi todo el cambio iba en el arranque. */
const DIM = { duration: motion.panel, easing: Easing.linear };

interface BottomSheetAction {
  label: string;
  tone: PushButtonTone;
  accessibilityLabel?: string;
  /** Corre cuando el panel ya terminó de bajar. */
  onPress: () => void;
}

interface BottomSheetProps {
  title: string;
  /** Las opciones, en una lista que se desplaza si no caben. */
  children: ReactNode;
  /** La acción fija de abajo ("Empezar"). */
  action: BottomSheetAction;
  /** Se cerró sin elegir (fondo o "atrás"). Llega cuando ya terminó de bajar. */
  onClose: () => void;
}

/**
 * Panel que sube desde abajo para elegir algo antes de empezar. Se monta al
 * abrirlo y se desmonta al cerrarlo: siempre parte de abajo.
 *
 * El panel y el fondo oscuro duran lo mismo, de ida y de vuelta. No se usa
 * `entering` de reanimated: en Android la ventana del Modal se mide primero
 * sin las barras del sistema y crece después, y esa animación dejaba el panel
 * fijo en la medida vieja, con un hueco debajo.
 */
export function BottomSheet({ title, children, action, onClose }: BottomSheetProps) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();

  const window = useWindowDimensions();
  const shown = useSharedValue(0);
  // Hasta medirlo, el alto de la ventana: fuera de la pantalla seguro.
  const height = useSharedValue(window.height);
  const dim = useSharedValue(0);
  // Sube cuando el panel está medido Y su ventana ya se ve: si empezara antes,
  // los primeros fotogramas se perderían y aparecería a medio camino.
  const ready = useRef({ measured: false, visible: false, opened: false });
  // El fondo no cierra hasta que el panel terminó de subir: en el navegador del
  // celular, el clic que sigue al toque que lo abrió cae sobre el fondo recién
  // puesto y lo cerraba en el acto.
  const settled = useRef(false);
  const settle = useCallback(() => {
    settled.current = true;
  }, []);
  const openWhenReady = (part: 'measured' | 'visible') => {
    ready.current[part] = true;
    const { measured, visible, opened } = ready.current;
    if (!measured || !visible || opened) return;
    ready.current.opened = true;
    shown.value = withTiming(1, SLIDE);
    dim.value = withTiming(1, DIM, () => {
      runOnJS(settle)();
    });
  };
  const onLayout = (event: LayoutChangeEvent) => {
    height.value = event.nativeEvent.layout.height;
    openWhenReady('measured');
  };

  // Baja y, ya abajo, hace lo pedido (cerrar o empezar). Solo cuenta la
  // primera petición: tocar otra vez mientras baja no hace nada.
  const afterClose = useRef<(() => void) | null>(null);
  const finish = useCallback(() => afterClose.current?.(), []);
  const closeThen = (next: () => void) => {
    if (afterClose.current !== null) return;
    afterClose.current = next;
    shown.value = withTiming(0, SLIDE);
    dim.value = withTiming(0, DIM, () => {
      runOnJS(finish)();
    });
  };

  // En Android el "atrás" ya llega por `onRequestClose`; en web, por aquí.
  useHardwareBack(() => {
    closeThen(onClose);
    return true;
  });

  const scrimStyle = useAnimatedStyle(() => ({ opacity: dim.value }));
  const sheetStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: (1 - shown.value) * height.value }],
  }));

  return (
    <Modal
      visible
      transparent
      statusBarTranslucent
      animationType="none"
      onShow={() => openWhenReady('visible')}
      onRequestClose={() => closeThen(onClose)}
    >
      {/* El Modal es otra ventana nativa: los gestos necesitan su propia raíz. */}
      <GestureHandlerRootView style={styles.backdrop}>
        <Animated.View
          style={[StyleSheet.absoluteFill, { backgroundColor: colors.scrim }, scrimStyle]}
        >
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Cerrar"
            style={StyleSheet.absoluteFill}
            onPress={() => {
              if (settled.current) closeThen(onClose);
            }}
          />
        </Animated.View>
        <Animated.View
          onLayout={onLayout}
          style={[
            styles.sheet,
            { backgroundColor: colors.background, paddingBottom: insets.bottom + spacing.md },
            sheetStyle,
          ]}
        >
          <Text style={[styles.title, { color: colors.textPrimary }]}>{title}</Text>
          <ScrollView style={styles.scroll} contentContainerStyle={styles.list}>
            {children}
          </ScrollView>
          <PushButton
            variant="solid"
            tone={action.tone}
            size="compact"
            fullWidth
            label={action.label}
            accessibilityLabel={action.accessibilityLabel}
            labelStyle={typography.headerTitle}
            onPress={() => closeThen(action.onPress)}
          />
        </Animated.View>
      </GestureHandlerRootView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  // En pantallas anchas, una columna centrada como la ruta.
  sheet: {
    width: '100%',
    maxWidth: controls.pathMaxWidth,
    maxHeight: '90%',
    alignSelf: 'center',
    gap: spacing.md,
    padding: spacing.md,
    paddingTop: spacing.lg,
    borderTopLeftRadius: radii.lg,
    borderTopRightRadius: radii.lg,
  },
  title: {
    ...typography.headerTitle,
    flexShrink: 0,
  },
  // Con poca altura (apaisado) la lista se desplaza y la acción sigue a la vista.
  scroll: {
    flexGrow: 0,
    flexShrink: 1,
  },
  list: {
    gap: spacing.sm,
  },
});
