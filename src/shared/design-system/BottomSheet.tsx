import { createContext, ReactNode, useCallback, useContext, useEffect, useRef } from 'react';
import {
  LayoutChangeEvent,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { useFocusEffect } from 'expo-router';
import Animated, {
  Easing,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

// Por archivo y no por el barrel: `shared/navigation` usa este módulo.
// eslint-disable-next-line no-restricted-imports -- el barrel de navigation importa ConfirmDialog: sería un ciclo
import { useHardwareBack } from '@/shared/navigation/useHardwareBack';
import { controls, easeOut, motion, radii, spacing, typography, useTheme } from '@/shared/theme';

import { PushButton, PushButtonTone } from './PushButton';
import { useSheetHost } from './SheetHost';

const SLIDE = { duration: motion.panel, easing: easeOut };
/** El fondo cambia a ritmo constante: con la curva del panel, casi todo el cambio iba en el arranque. */
const DIM = { duration: motion.panel, easing: Easing.linear };

interface BottomSheetAction {
  label: string;
  tone: PushButtonTone;
  accessibilityLabel?: string;
  /**
   * Corre al tocar y tiene que abrir otra pantalla, que entra tapando el panel.
   * Con `opensPanel` lo que abre es otro panel: este baja antes.
   */
  onPress: () => void;
  opensPanel?: boolean;
}

/** Lo que puede hacer una opción que no espera a la acción de abajo. */
export interface BottomSheetControls {
  /** Abre otra pantalla, que entra tapando el panel quieto. */
  leave: (open: () => void) => void;
  /** Baja el panel (p. ej. al cambiar de pestaña, que no lo taparía). */
  close: () => void;
}

const SheetControlsContext = createContext<BottomSheetControls | null>(null);

/** Los controles del panel en el que se está pintando. */
export function useBottomSheet(): BottomSheetControls {
  const controls = useContext(SheetControlsContext);
  if (controls === null) throw new Error('useBottomSheet va dentro de un BottomSheet');
  return controls;
}

interface BottomSheetProps {
  title: string;
  /** Dibujo propio junto al título, y una frase debajo. */
  icon?: ReactNode;
  subtitle?: string;
  /** Las opciones, en una lista que se desplaza si no caben. */
  children: ReactNode;
  /** La acción fija de abajo ("Empezar"). */
  action?: BottomSheetAction;
  /** Botón que solo baja el panel ("Entendido", "Ahora no"). */
  dismissLabel?: string;
  /** A color entero, cuando es la acción principal del panel; si no, neutro. */
  dismissTone?: PushButtonTone;
  /** Hay que responder con un botón: ni el fondo ni el "atrás" lo cierran. */
  required?: boolean;
  /**
   * El panel ya no se ve y hay que desmontarlo: terminó de bajar (fondo o
   * "atrás") o la pantalla que abrió su acción ya lo tapa.
   */
  onClose: () => void;
}

/**
 * Panel que sube desde abajo para elegir algo antes de empezar. Se monta al
 * abrirlo y se desmonta al cerrarlo: siempre parte de abajo.
 *
 * El panel y el fondo oscuro duran lo mismo, de ida y de vuelta. Al aceptar no
 * baja: se queda quieto y la pantalla nueva entra por encima (`SheetHost`).
 */
export function BottomSheet({
  title,
  icon,
  subtitle,
  children,
  action,
  dismissLabel,
  dismissTone,
  required = false,
  onClose,
}: BottomSheetProps) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();

  const window = useWindowDimensions();
  const shown = useSharedValue(0);
  // Hasta medirlo, el alto de la ventana: fuera de la pantalla seguro.
  const height = useSharedValue(window.height);
  const dim = useSharedValue(0);
  const opened = useRef(false);
  // El fondo no cierra hasta que el panel terminó de subir: en el navegador del
  // celular, el clic que sigue al toque que lo abrió cae sobre el fondo recién
  // puesto y lo cerraba en el acto.
  const settled = useRef(false);
  const settle = useCallback(() => {
    settled.current = true;
  }, []);
  // Sube cuando ya se sabe cuánto mide.
  const onLayout = (event: LayoutChangeEvent) => {
    height.value = event.nativeEvent.layout.height;
    if (opened.current) return;
    opened.current = true;
    shown.value = withTiming(1, SLIDE);
    dim.value = withTiming(1, DIM, () => {
      runOnJS(settle)();
    });
  };

  // Solo cuenta lo primero que se pida, cerrar o aceptar: lo que se toque
  // después, mientras baja o mientras entra la otra pantalla, no hace nada.
  const state = useRef<'open' | 'closing' | 'accepted'>('open');
  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);
  const afterClosing = useRef<(() => void) | null>(null);
  const finish = useCallback(() => {
    state.current = 'closing';
    onCloseRef.current();
    afterClosing.current?.();
    afterClosing.current = null;
  }, []);

  const close = () => {
    if (state.current !== 'open') return;
    state.current = 'closing';
    shown.value = withTiming(0, SLIDE);
    dim.value = withTiming(0, DIM, () => {
      runOnJS(finish)();
    });
  };
  const leave = (open: () => void) => {
    if (state.current !== 'open') return;
    state.current = 'accepted';
    open();
  };

  const accept = ({ onPress, opensPanel = false }: BottomSheetAction) => {
    if (!opensPanel) {
      leave(onPress);
      return;
    }
    if (state.current !== 'open') return;
    afterClosing.current = onPress;
    close();
  };

  // Tras aceptar se desmonta cuando la pantalla nueva ya lo tapa, o al volver
  // si se retrocedió antes de eso.
  const covering = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(covering.current), []);
  useFocusEffect(
    useCallback(() => {
      clearTimeout(covering.current);
      if (state.current === 'accepted') finish();
      return () => {
        if (state.current === 'accepted') {
          covering.current = setTimeout(finish, motion.screenCover);
        }
      };
    }, [finish]),
  );

  useHardwareBack(() => {
    if (!required) close();
    return true;
  });

  const scrimStyle = useAnimatedStyle(() => ({ opacity: dim.value }));
  const sheetStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: (1 - shown.value) * height.value }],
  }));

  return useSheetHost(
    <View style={styles.backdrop} accessibilityViewIsModal>
      <Animated.View
        style={[StyleSheet.absoluteFill, { backgroundColor: colors.scrim }, scrimStyle]}
      >
        {/* Obligatorio, sigue aquí sin hacer nada: para el toque antes de lo de detrás. */}
        <Pressable
          accessible={!required}
          accessibilityRole={required ? undefined : 'button'}
          accessibilityLabel={required ? undefined : 'Cerrar'}
          style={StyleSheet.absoluteFill}
          onPress={() => {
            if (settled.current && !required) close();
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
        <View style={styles.heading}>
          {icon}
          <View style={styles.headingTexts}>
            <Text style={[styles.title, { color: colors.textPrimary }]}>{title}</Text>
            {subtitle != null && (
              <Text style={[styles.subtitle, { color: colors.textSecondary }]}>{subtitle}</Text>
            )}
          </View>
        </View>
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
        >
          <SheetControlsContext value={{ leave, close }}>{children}</SheetControlsContext>
        </ScrollView>
        <View style={styles.actions}>
          {dismissLabel != null && (
            <PushButton
              variant={dismissTone === undefined ? 'selectable' : 'solid'}
              tone={dismissTone}
              size="compact"
              style={styles.action}
              label={dismissLabel}
              labelStyle={typography.headerTitle}
              onPress={close}
            />
          )}
          {action != null && (
            <PushButton
              variant="solid"
              tone={action.tone}
              size="compact"
              style={styles.action}
              label={action.label}
              accessibilityLabel={action.accessibilityLabel}
              labelStyle={typography.headerTitle}
              onPress={() => accept(action)}
            />
          )}
        </View>
      </Animated.View>
    </View>,
  );
}

const styles = StyleSheet.create({
  backdrop: {
    ...StyleSheet.absoluteFill,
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
  heading: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  headingTexts: {
    flex: 1,
    gap: spacing.xs,
  },
  title: {
    ...typography.headerTitle,
    flexShrink: 0,
  },
  subtitle: {
    ...typography.subtitle,
    flexShrink: 0,
  },
  actions: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  action: {
    flex: 1,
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
