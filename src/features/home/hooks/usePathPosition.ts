import { useCallback, useEffect, useRef, useState } from 'react';
import { LayoutChangeEvent, View } from 'react-native';

import { PathModuleId, STAGES } from '@/domain/lessons';
import { useStageSelectionStore } from '@/shared/lesson-progress';
import { spacing } from '@/shared/theme';

import { useStageScroll } from './useStageScroll';

/**
 * Dónde está la ruta del Home: mide lo que hace falta, la coloca al abrir la
 * app en la última etapa con la que se interactuó y salta a la etapa o al
 * módulo que se le pida.
 */
export function usePathPosition() {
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
  const onViewportLayout = useCallback((event: LayoutChangeEvent) => {
    const { width, height } = event.nativeEvent.layout;
    setViewport({ width, height });
  }, []);
  const { scrollRef, onScroll, onSectionLayout, scrollToOffset, current, measured } =
    useStageScroll(STAGES.length, stageLine);

  // Las filas de los módulos, para medir UNA al saltar a ella. Con un
  // `onLayout` en cada una, abrir un módulo mandaba un evento por fila y
  // fotograma y la animación perdía fluidez.
  const moduleRows = useRef(new Map<PathModuleId, View>());
  const stageSections = useRef(new Map<number, View>());
  const contentRef = useRef<View>(null);
  const registerModule = useCallback((id: PathModuleId, row: View | null) => {
    if (row !== null) moduleRows.current.set(id, row);
  }, []);
  const registerStage = useCallback((index: number, section: View | null) => {
    if (section !== null) stageSections.current.set(index, section);
  }, []);

  /**
   * Coloca la ruta en una etapa o, si se pide, en uno de sus módulos. Se mide en
   * el momento: en web, `onLayout` avisa de lo que cambia de tamaño y no de lo
   * que solo se mueve, así que una posición guardada puede ser vieja.
   *
   * Todo se mide respecto a `contentRef`, que contiene a las etapas: en nativo
   * `measureLayout` FALLA, sin avisar, si no se le da un ancestro (con la Etapa 0
   * como referencia la ruta nunca se movía).
   */
  const show = useCallback(
    (stageIndex: number, moduleId: PathModuleId | null) => {
      const start = stageSections.current.get(0);
      const content = contentRef.current;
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
  const goTo = useCallback(
    (stageIndex: number, moduleId: PathModuleId | null) => {
      if (restored.current) show(stageIndex, moduleId);
      else firstModule.current = moduleId;
    },
    [show],
  );

  // Una sola vez, cuando ya están medidas la tarjeta, la ventana y las etapas
  // (antes, el desplazamiento no tendría adónde llegar): se coloca la ruta en
  // la última etapa guardada.
  const viewportHeight = viewport.height;
  useEffect(() => {
    if (restored.current || bannerHeight === 0 || viewportHeight === 0 || !measured) return;
    restored.current = true;
    const { last } = useStageSelectionStore.getState();
    if (last < 0 || last >= STAGES.length) return;
    // Dos fotogramas después: el relleno final y el ancho de las filas (que
    // cambia dónde parten sus títulos) ya están aplicados y medidos.
    requestAnimationFrame(() => requestAnimationFrame(() => show(last, firstModule.current)));
  }, [bannerHeight, viewportHeight, measured, show]);

  return {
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
    /** La etapa que está bajo la tarjeta fija. */
    current,
    goTo,
  };
}
