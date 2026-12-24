import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import {
  completeTheory,
  ModuleId,
  PracticeSetId,
  practiceLength,
  progressOf,
  ProgressMap,
  recordPractice,
  recordRetry,
  recordSet,
} from '@/domain/lessons';
import { mmkvStorage } from '@/shared/settings';

interface LessonProgressState {
  modules: ProgressMap;
  completeTheory: (id: ModuleId) => void;
  recordPractice: (id: ModuleId, score: number) => void;
  /** Cierra un intento con sus fallos recuperados (`score` = total). */
  recordRetry: (id: ModuleId, score: number) => void;
  /** Una lección terminada, en los módulos cuya práctica se divide en varias. */
  recordSet: (id: ModuleId, set: PracticeSetId) => void;
}

/**
 * Progreso de la ruta del Home, guardado en el dispositivo con MMKV (el mismo
 * almacenamiento síncrono que los ajustes: la ruta se pinta ya con su estado
 * real, sin parpadear). Las reglas —qué completa un módulo, qué desbloquea—
 * viven en `domain/lessons/progress.ts`; aquí solo se guardan.
 *
 * `version` permite migrar el formato hacia adelante cuando se añadan campos
 * (o cuando el progreso pase a Supabase).
 */
export const useLessonProgressStore = create<LessonProgressState>()(
  persist(
    (set) => ({
      modules: {},
      completeTheory: (id) =>
        set((state) => ({
          modules: {
            ...state.modules,
            [id]: completeTheory(progressOf(state.modules, id), new Date().toISOString()),
          },
        })),
      recordPractice: (id, score) =>
        set((state) => ({
          modules: {
            ...state.modules,
            [id]: recordPractice(
              progressOf(state.modules, id),
              score,
              practiceLength(id),
              new Date().toISOString(),
            ),
          },
        })),
      recordRetry: (id, score) =>
        set((state) => ({
          modules: {
            ...state.modules,
            [id]: recordRetry(
              progressOf(state.modules, id),
              score,
              practiceLength(id),
              new Date().toISOString(),
            ),
          },
        })),
      recordSet: (id, practiceSet) =>
        set((state) => ({
          modules: {
            ...state.modules,
            [id]: recordSet(
              progressOf(state.modules, id),
              id,
              practiceSet,
              new Date().toISOString(),
            ),
          },
        })),
    }),
    {
      name: 'lesson-progress',
      version: 1,
      storage: createJSONStorage(() => mmkvStorage),
      partialize: (state) => ({ modules: state.modules }),
    },
  ),
);
