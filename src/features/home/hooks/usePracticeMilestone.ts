import { useCallback, useEffect, useMemo, useState } from 'react';

import { PracticeLevel, readyLevels } from '@/domain/lessons';
import {
  notAnnounced,
  useLessonProgressStore,
  usePracticeGuideStore,
} from '@/shared/lesson-progress';
import { motion } from '@/shared/theme';

/** Lo que tarda el nodo del módulo en terminar de volverse dorado (`useStatusTransition`). */
const AFTER_CELEBRATION = motion.enter + motion.statusChange + motion.shine;

export interface PracticeMilestone {
  /** Los niveles de Ejercicios recién alcanzados, o `null` si no hay aviso. */
  levels: readonly PracticeLevel[] | null;
  dismiss: () => void;
}

/**
 * "Ya conoces lo necesario para…": al volver a la ruta tras completar el
 * módulo que faltaba, avisa una sola vez de qué se puede practicar ya en
 * Ejercicios. Espera a que se vea el módulo completarse.
 */
export function usePracticeMilestone(visible: boolean): PracticeMilestone {
  const progress = useLessonProgressStore((state) => state.modules);
  const announced = usePracticeGuideStore((state) => state.announced);
  const fresh = useMemo(
    () => notAnnounced(readyLevels(progress), announced),
    [progress, announced],
  );
  const [levels, setLevels] = useState<readonly PracticeLevel[] | null>(null);

  useEffect(() => {
    if (!visible || fresh.length === 0) return;
    const timer = setTimeout(() => {
      setLevels(fresh);
      usePracticeGuideStore.getState().announce(fresh);
    }, AFTER_CELEBRATION);
    return () => clearTimeout(timer);
  }, [visible, fresh]);

  return { levels, dismiss: useCallback(() => setLevels(null), []) };
}
