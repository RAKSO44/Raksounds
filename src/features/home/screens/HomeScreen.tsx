import { useCallback, useEffect, useRef, useState } from 'react';
import { LayoutChangeEvent, StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { useFocusEffect } from 'expo-router';

import {
  EMPTY_PROGRESS,
  hasPractice,
  ModuleId,
  PathModule,
  PathModuleId,
  PracticeSetId,
  practiceSets,
  progressOf,
  STAGES,
} from '@/domain/lessons';
import { ConfirmDialog, Header, MapIcon } from '@/shared/design-system';
import { XpTotal } from '@/shared/experience';
import { useHardwareBack, useScreenRouter } from '@/shared/navigation';
import { controls, motion, spacing, useTheme } from '@/shared/theme';

import { LessonPath, ModuleRow } from '../components/ModuleRow';
import { PracticeMilestoneSheet } from '../components/PracticeMilestoneSheet';
import { PracticeSetSheet } from '../components/PracticeSetSheet';
import { StageBanner } from '../components/StageBanner';
import { hasTheory } from '../components/theory/theoryPages';
import { StageDivider } from '../components/StageDivider';
import { usePracticeMilestone } from '../hooks/usePracticeMilestone';
import { useStageScroll } from '../hooks/useStageScroll';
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
  // El alto de la tarjeta cambia con la etapa (un título de 2 líneas, otro de
  // 1). Si el relleno de la ruta o la línea que decide la etapa actual lo
  // siguieran, cambiar de etapa movería esa línea, devolvería la etapa anterior
  // y la tarjeta parpadearía entre las dos. Por eso ninguno depende de la etapa
  // que se muestra:
  // - `bannerHeight` (relleno de arriba): el alto con la Etapa 0, la única que
  //   se ve con la ruta arriba del todo.
  // - `stageLine` (línea de cambio): el alto MÁS BAJO medido; solo puede bajar,
  //   así que no oscila, y un divisor ya está tapado al cruzarla.
  const [bannerHeight, setBannerHeight] = useState(0);
  const [stageLine, setStageLine] = useState(0);
  const onBannerHeight = useCallback((height: number, stageIndex: number) => {
    if (stageIndex === 0) setBannerHeight(height);
    setStageLine((line) => (line === 0 ? height : Math.min(line, height)));
  }, []);
  const [viewport, setViewport] = useState({ width: 0, height: 0 });
  const viewportHeight = viewport.height;
  const { scrollRef, onScroll, onSectionLayout, scrollToOffset, current, measured } =
    useStageScroll(STAGES.length, stageLine);

  // Las filas de los módulos, para medir UNA al saltar a ella. Con un
  // `onLayout` en cada una, abrir un módulo mandaba un evento por fila y
  // fotograma y la animación perdía fluidez.
  const moduleRows = useRef(new Map<PathModuleId, View>());
  const stageSections = useRef(new Map<number, View>());
  const pathContent = useRef<View>(null);
  /**
   * Coloca la ruta en una etapa o, si se pide, en uno de sus módulos. Se mide en
   * el momento: en web, `onLayout` avisa de lo que cambia de tamaño y no de lo
   * que solo se mueve, así que una posición guardada puede ser vieja.
   *
   * Todo se mide respecto a `pathContent`, que contiene a las etapas: en nativo
   * `measureLayout` FALLA, sin avisar, si no se le da un ancestro (con la Etapa 0
   * como referencia la ruta nunca se movía).
   */
  const showInPath = useCallback(
    (stageIndex: number, moduleId: PathModuleId | null) => {
      const start = stageSections.current.get(0);
      const content = pathContent.current;
      if (stageIndex === 0) scrollToOffset(0);
      if (!start || !content) return;
      // El primer módulo de una etapa ya queda a la vista, con el título encima.
      const row =
        moduleId === null || moduleId === STAGES[stageIndex].modules[0].id
          ? undefined
          : moduleRows.current.get(moduleId);
      const target = row ?? (stageIndex > 0 ? stageSections.current.get(stageIndex) : undefined);
      if (!target) return;
      const margin = row ? spacing.md : 0;
      start.measureLayout(content, (_x, startY) =>
        target.measureLayout(content, (_left, y) => scrollToOffset(y - startY - margin)),
      );
    },
    [scrollToOffset],
  );
  // La ruta ya se colocó por primera vez: antes no hay medidas a las que saltar.
  const restored = useRef(false);
  /** El módulo pedido antes de eso, para la primera colocación. */
  const firstModule = useRef<PathModuleId | null>(null);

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
        if (restored.current) showInPath(pending, pendingModule);
        else firstModule.current = pendingModule;
      }
      return () => {
        setVisible(false);
        closing.current = setTimeout(() => setOpenNumber(null), motion.screenCover);
      };
    }, [showInPath]),
  );

  // Una sola vez, cuando ya están medidas la tarjeta, la ventana y las etapas
  // (antes, el desplazamiento no tendría adónde llegar): se coloca la ruta en
  // la última etapa guardada.
  useEffect(() => {
    if (restored.current || bannerHeight === 0 || viewportHeight === 0 || !measured) return;
    restored.current = true;
    const { last } = useStageSelectionStore.getState();
    if (last < 0 || last >= STAGES.length) return;
    // Dos fotogramas después: el relleno final y el ancho de las filas (que
    // cambia dónde parten sus títulos) ya están aplicados y medidos.
    requestAnimationFrame(() => requestAnimationFrame(() => showInPath(last, firstModule.current)));
  }, [bannerHeight, viewportHeight, measured, showInPath]);

  useHardwareBack(
    useCallback(() => {
      setOpenNumber(null);
      return true;
    }, []),
    openNumber !== null,
  );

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
  const lastMinHeight = Math.max(0, viewportHeight - bannerHeight);
  // Ancho de una fila de módulo: la columna (con su tope en pantallas anchas)
  // menos su margen lateral.
  const rowWidth = Math.min(viewport.width, controls.pathMaxWidth) - spacing.md * 2;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Header icon={<MapIcon />} title="Ruta">
        <XpTotal showGain />
      </Header>
      <View
        style={styles.body}
        onLayout={(event: LayoutChangeEvent) => {
          const { width, height } = event.nativeEvent.layout;
          setViewport({ width, height });
        }}
      >
        <Animated.ScrollView
          ref={scrollRef}
          onScroll={onScroll}
          scrollEventThrottle={16}
          // Se desplaza igual; solo no se ve la barra de desplazamiento.
          showsVerticalScrollIndicator={false}
        >
          <View
            ref={pathContent}
            collapsable={false}
            style={{ paddingTop: bannerHeight, paddingBottom: spacing.xl }}
          >
            {STAGES.map((stage, index) => (
              <View
                key={stage.number}
                ref={(section) => {
                  if (section !== null) stageSections.current.set(index, section);
                }}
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
                        ref={(row) => {
                          if (row !== null) moduleRows.current.set(module.id, row);
                        }}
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
