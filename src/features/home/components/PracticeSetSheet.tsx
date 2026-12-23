import { ComponentProps, useCallback, useRef, useState } from 'react';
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
import { MaterialCommunityIcons } from '@expo/vector-icons';

import {
  isSetCompleted,
  ModuleId,
  ModuleProgress,
  nextPracticeSet,
  PathModule,
  PracticeSet,
  PracticeSetId,
  practiceSets,
} from '@/domain/lessons';
import { PushButton, PushButtonTone } from '@/shared/design-system';
import { controls, motion, radii, spacing, typography, useTheme } from '@/shared/theme';

const SLIDE = { duration: motion.panel, easing: Easing.out(Easing.cubic) };
/** El fondo cambia a ritmo constante: con la curva del panel, casi todo el cambio iba en el arranque. */
const DIM = { duration: motion.panel, easing: Easing.linear };

interface PracticeSetSheetProps {
  /** El módulo cuya lección se elige; `null` = cerrado. */
  module: PathModule | null;
  /** Color de la etapa del módulo. */
  tone: PushButtonTone;
  progress: ModuleProgress;
  /** Los dos llegan cuando el panel ya terminó de bajar. */
  onStart: (id: ModuleId, set: PracticeSetId) => void;
  onClose: () => void;
}

/**
 * Panel que sube desde abajo al pulsar Ejercicios en un módulo dividido en
 * lecciones. Abre con la que toca ya elegida: basta con "Empezar". Nada está
 * bloqueado: se puede elegir cualquiera y repetir las hechas (ícono dorado).
 */
export function PracticeSetSheet({ module, onStart, ...props }: PracticeSetSheetProps) {
  const id = module?.lessonId ?? null;
  if (module === null || id === null) return null;
  // Se monta al abrirlo: siempre parte de abajo y con la lección que toca.
  return (
    <OpenSheet
      {...props}
      title={module.title}
      sets={practiceSets(id)}
      initial={nextPracticeSet(props.progress, id)}
      onStart={(set) => onStart(id, set)}
    />
  );
}

interface OpenSheetProps {
  title: string;
  sets: readonly PracticeSet[];
  initial: PracticeSetId | null;
  tone: PushButtonTone;
  progress: ModuleProgress;
  onStart: (set: PracticeSetId) => void;
  onClose: () => void;
}

/**
 * El panel y el fondo oscuro duran lo mismo, de ida y de vuelta. No se usa
 * `entering` de reanimated: en Android la ventana del Modal se mide primero
 * sin las barras del sistema y crece después, y esa animación dejaba el panel
 * fijo en la medida vieja, con un hueco debajo.
 */
function OpenSheet({ title, sets, initial, tone, progress, onStart, onClose }: OpenSheetProps) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const [chosenId, setChosenId] = useState(initial);
  const chosen = sets.find((set) => set.id === chosenId) ?? sets[0];

  const action = startLabel(chosen, isSetCompleted(progress, chosen.id));

  const window = useWindowDimensions();
  const shown = useSharedValue(0);
  // Hasta medirlo, el alto de la ventana: fuera de la pantalla seguro.
  const height = useSharedValue(window.height);
  const dim = useSharedValue(0);
  // Sube cuando el panel está medido Y su ventana ya se ve: si empezara antes,
  // los primeros fotogramas se perderían y aparecería a medio camino.
  const ready = useRef({ measured: false, visible: false, opened: false });
  const openWhenReady = (part: 'measured' | 'visible') => {
    ready.current[part] = true;
    const { measured, visible, opened } = ready.current;
    if (!measured || !visible || opened) return;
    ready.current.opened = true;
    shown.value = withTiming(1, SLIDE);
    dim.value = withTiming(1, DIM);
  };
  const onLayout = (event: LayoutChangeEvent) => {
    height.value = event.nativeEvent.layout.height;
    openWhenReady('measured');
  };

  // Baja y, ya abajo, hace lo pedido (cerrar o empezar). Solo cuenta la
  // primera petición: tocar otra vez mientras baja no hace nada.
  const afterClose = useRef<(() => void) | null>(null);
  const finish = useCallback(() => afterClose.current?.(), []);
  const closeThen = (action: () => void) => {
    if (afterClose.current !== null) return;
    afterClose.current = action;
    shown.value = withTiming(0, SLIDE);
    dim.value = withTiming(0, DIM, () => {
      runOnJS(finish)();
    });
  };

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
            onPress={() => closeThen(onClose)}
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
            {sets.map((set) => {
              const done = isSetCompleted(progress, set.id);
              return (
                <PushButton
                  key={set.id}
                  variant="selectable"
                  tone={tone}
                  selected={set.id === chosen.id}
                  size="compact"
                  fullWidth
                  yieldsToScroll
                  iconPlacement="start"
                  glyph={(color) => (
                    <MaterialCommunityIcons
                      name={setIcon(set, done)}
                      size={26}
                      color={done ? colors.warning : color}
                    />
                  )}
                  label={set.name}
                  sublabel={set.topic}
                  accessibilityLabel={`${set.name}: ${set.topic}${done ? '. Completada' : ''}`}
                  onPress={() => setChosenId(set.id)}
                />
              );
            })}
          </ScrollView>
          <PushButton
            variant="solid"
            tone={tone}
            size="compact"
            fullWidth
            label={action}
            accessibilityLabel={`${action}: ${chosen.name}`}
            labelStyle={typography.headerTitle}
            onPress={() => closeThen(() => onStart(chosen.id))}
          />
        </Animated.View>
      </GestureHandlerRootView>
    </Modal>
  );
}

function setIcon(
  set: PracticeSet,
  done: boolean,
): ComponentProps<typeof MaterialCommunityIcons>['name'] {
  if (set.id === 'mixed') return 'infinity';
  return done ? 'check-circle' : 'play-circle-outline';
}

function startLabel(set: PracticeSet, done: boolean): string {
  if (set.id === 'mixed') return 'Practicar';
  return done ? 'Repetir' : 'Empezar';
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
  // Con poca altura (apaisado) la lista se desplaza y "Empezar" sigue a la vista.
  scroll: {
    flexGrow: 0,
    flexShrink: 1,
  },
  list: {
    gap: spacing.sm,
  },
});
