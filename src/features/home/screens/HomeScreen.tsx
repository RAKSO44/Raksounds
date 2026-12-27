import { useCallback, useEffect, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { useFocusEffect } from 'expo-router';

import {
  EMPTY_PROGRESS,
  hasPractice,
  ModuleId,
  PathModule,
  PracticeSetId,
  practiceSets,
  progressOf,
  STAGES,
} from '@/domain/lessons';
import { ConfirmDialog, Header, MapIcon } from '@/shared/design-system';
import { XpTotal } from '@/shared/experience';
import { useBackAction, useScreenRouter } from '@/shared/navigation';
import { controls, motion, spacing, useTheme } from '@/shared/theme';

import { LessonPath, ModuleRow } from '../components/ModuleRow';
import { PracticeMilestoneSheet } from '../components/PracticeMilestoneSheet';
import { PracticeSetSheet } from '../components/PracticeSetSheet';
import { StageBanner } from '../components/StageBanner';
import { hasTheory } from '../components/theory/theoryPages';
import { StageDivider } from '../components/StageDivider';
import { usePracticeMilestone } from '../hooks/usePracticeMilestone';
import { usePathPosition } from '../hooks/usePathPosition';
import {
  stageTone,
  useLessonProgressStore,
  useStageSelectionStore,
} from '@/shared/lesson-progress';

/**
 * El Home ("Ruta de aprendizaje"): las etapas del roadmap, una tras otra, separadas por una
 * línea con su título. Arriba, una única tarjeta fija dice en qué etapa se
 * está y, al tocarla, abre la pantalla con todas para saltar a cualquiera.
 *
 * Al abrir la app, la ruta arranca en la última etapa con la que se
 * interactuó (guardada en el dispositivo).
 *
 * Tocar un módulo lo abre en tarjeta (y cierra el que estuviera abierto);
 * tocarlo de nuevo lo cierra. Nada está bloqueado: un módulo "Próximamente"
 * también se abre para ver su temario, y es al pulsar su Teoría o sus
 * Ejercicios cuando avisa de que llegan pronto.
 */
export function HomeScreen() {
  const { colors } = useTheme();
  const router = useScreenRouter();
  const progress = useLessonProgressStore((state) => state.modules);
  const [openNumber, setOpenNumber] = useState<number | null>(null);
  // La parte que aún no existe: la teoría o los ejercicios de un módulo.
  const [soon, setSoon] = useState<{ module: PathModule; part: 'theory' | 'practice' } | null>(
    null,
  );
  // El módulo cuya lección se está eligiendo.
  const [picking, setPicking] = useState<PathModule | null>(null);
  const [visible, setVisible] = useState(true);
  const milestone = usePracticeMilestone(visible);
  const {
    scrollRef,
    onScroll,
    contentRef,
    onSectionLayout,
    registerStage,
    registerModule,
    viewport,
    onViewportLayout,
    bannerHeight,
    onBannerHeight,
    current,
    goTo,
  } = usePathPosition();

  // Al salir (a una lección, a otra pestaña) se cierra lo abierto, pero recién
  // cuando la pantalla nueva ya lo tapa: cerrarlo antes hacía saltar toda la
  // ruta a la vista, detrás de la lección que entraba. Y mientras no se ve, los
  // nodos no animan sus cambios de estado. Al volver de la pantalla de etapas se
  // salta a la elegida, y al venir de Ejercicios, al módulo pedido, ya abierto.
  const closing = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(closing.current), []);
  useFocusEffect(
    useCallback(() => {
      clearTimeout(closing.current);
      setVisible(true);
      const { pending, pendingModule, clear } = useStageSelectionStore.getState();
      if (pending !== null) {
        clear();
        const module = STAGES[pending].modules.find(({ id }) => id === pendingModule);
        setOpenNumber(module?.number ?? null);
        goTo(pending, pendingModule);
      }
      return () => {
        setVisible(false);
        closing.current = setTimeout(() => setOpenNumber(null), motion.screenCover);
      };
    }, [goTo]),
  );

  const closeModule = useCallback(() => setOpenNumber(null), []);
  useBackAction(closeModule, openNumber !== null);

  // Estables: cada ModuleRow está memoizado y, al abrir o cerrar uno, solo
  // deben volver a pintarse los dos que cambian, no toda la ruta.
  const toggle = useCallback((module: PathModule, stageIndex: number) => {
    useStageSelectionStore.getState().touch(stageIndex);
    setOpenNumber((now) => (now === module.number ? null : module.number));
  }, []);

  const openLesson = useCallback(
    (pathname: LessonPath, module: PathModule) => {
      const theory = pathname === '/lesson/theory';
      const id = module.lessonId;
      if (id === null || (theory ? !hasTheory(id) : !hasPractice(id))) {
        setSoon({ module, part: theory ? 'theory' : 'practice' });
        return;
      }
      if (!theory && practiceSets(id).length > 0) {
        setPicking(module);
        return;
      }
      router.push({ pathname, params: { module: id } });
    },
    [router],
  );

  const startSet = useCallback(
    (id: ModuleId, set: PracticeSetId) => {
      router.push({ pathname: '/lesson/practice', params: { module: id, set } });
    },
    [router],
  );

  // La última etapa mide al menos lo que se ve bajo la tarjeta: así su divisor
  // puede subir hasta ella (si no, la tarjeta nunca cambiaría). Es un mínimo de
  // layout, no una medición: no hay que volver a calcularlo mientras un
  // módulo de esa etapa se abre.
  const lastMinHeight = Math.max(0, viewport.height - bannerHeight);
  // Ancho de una fila de módulo: la columna (con su tope en pantallas anchas)
  // menos su margen lateral.
  const rowWidth = Math.min(viewport.width, controls.pathMaxWidth) - spacing.md * 2;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Header
        icon={<MapIcon />}
        title="Ruta"
        titleAction={{
          accessibilityLabel: 'Cómo funciona la Ruta',
          onPress: () => router.push('/guide/path'),
        }}
      >
        <XpTotal showGain />
      </Header>
      <View style={styles.body} onLayout={onViewportLayout}>
        <Animated.ScrollView
          ref={scrollRef}
          onScroll={onScroll}
          scrollEventThrottle={16}
          // Se desplaza igual; solo no se ve la barra de desplazamiento.
          showsVerticalScrollIndicator={false}
        >
          <View
            ref={contentRef}
            collapsable={false}
            style={{ paddingTop: bannerHeight, paddingBottom: spacing.xl }}
          >
            {STAGES.map((stage, index) => (
              <View
                key={stage.number}
                ref={(section) => registerStage(index, section)}
                onLayout={onSectionLayout(index)}
                style={[styles.column, index === STAGES.length - 1 && { minHeight: lastMinHeight }]}
              >
                {index > 0 && <StageDivider stage={stage} />}
                <View style={styles.modules}>
                  {stage.modules.map((module) => {
                    return (
                      <View
                        key={module.number}
                        collapsable={false}
                        ref={(row) => registerModule(module.id, row)}
                      >
                        <ModuleRow
                          module={module}
                          upcoming={isUpcoming(module.lessonId)}
                          stageIndex={index}
                          tone={stageTone(stage.number)}
                          open={openNumber === module.number}
                          lessonProgress={
                            module.lessonId === null
                              ? EMPTY_PROGRESS
                              : progressOf(progress, module.lessonId)
                          }
                          visible={visible}
                          width={rowWidth}
                          onToggle={toggle}
                          onOpenLesson={openLesson}
                        />
                      </View>
                    );
                  })}
                </View>
              </View>
            ))}
          </View>
        </Animated.ScrollView>

        <StageBanner
          stages={STAGES}
          current={current}
          onOpen={() => router.push({ pathname: '/stages', params: { current: String(current) } })}
          onHeight={onBannerHeight}
        />
      </View>

      <PracticeSetSheet
        module={picking}
        tone={stageTone(stageOf(picking))}
        progress={
          picking === null || picking.lessonId === null
            ? EMPTY_PROGRESS
            : progressOf(progress, picking.lessonId)
        }
        onStart={startSet}
        onClose={() => setPicking(null)}
      />

      <ConfirmDialog
        visible={soon !== null}
        title="Próximamente"
        message={
          soon === null
            ? ''
            : soon.part === 'theory'
              ? `La teoría del módulo ${soon.module.number}, «${soon.module.title}», estará disponible muy pronto.`
              : `Los ejercicios del módulo ${soon.module.number}, «${soon.module.title}», estarán disponibles muy pronto.`
        }
        confirmLabel="Entendido"
        confirmTone="brand"
        onConfirm={() => setSoon(null)}
        onCancel={() => setSoon(null)}
      />

      <PracticeMilestoneSheet
        levels={milestone.levels}
        onPractice={(kind, level) =>
          router.push({
            pathname: '/exercise/levels',
            params: { mode: kind, level: String(level) },
          })
        }
        onClose={milestone.dismiss}
      />
    </View>
  );
}

/** Número de la etapa de un módulo (0 si no hay ninguno). */
function stageOf(module: PathModule | null): number {
  return (
    STAGES.find((stage) => stage.modules.some((m) => m.number === module?.number))?.number ?? 0
  );
}

/**
 * "Próximamente": sin teoría ni ejercicios todavía (también un módulo que ya
 * tiene `ModuleId`, como los Patrones rítmicos). Sale neutro, sin color.
 */
function isUpcoming(id: ModuleId | null): boolean {
  return id === null || (!hasTheory(id) && !hasPractice(id));
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  body: {
    flex: 1,
  },
  // En pantallas anchas la ruta es una columna centrada, no una fila estirada.
  column: {
    width: '100%',
    maxWidth: controls.pathMaxWidth,
    alignSelf: 'center',
  },
  modules: {
    gap: spacing.lg,
    paddingHorizontal: spacing.md,
    paddingTop: spacing.sm,
  },
});
