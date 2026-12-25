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
  recordReview,
  recordSet,
  SetAttempt,
} from '@/domain/lessons';
import { mmkvStorage } from '@/shared/settings';

interface LessonProgressState {
  modules: ProgressMap;
  completeTheory: (id: ModuleId) => void;
  /** `score`: aciertos a la primera; `solved`: con los corregidos. */
  recordPractice: (id: ModuleId, score: number, solved: number) => void;
  /** Suma a un intento lo resuelto al repasar sus fallos (`solved` = total). */
  recordReview: (id: ModuleId, solved: number) => void;
  /** Una lección terminada, en los módulos cuya práctica se divide en varias. */
  recordSet: (id: ModuleId, set: PracticeSetId, attempt: SetAttempt) => void;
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
      recordPractice: (id, score, solved) =>
        set((state) => ({
          modules: {
            ...state.modules,
            [id]: recordPractice(
              progressOf(state.modules, id),
              score,
              practiceLength(id),
              new Date().toISOString(),
              solved,
            ),
          },
        })),
      recordReview: (id, solved) =>
        set((state) => ({
          modules: {
            ...state.modules,
            [id]: recordReview(
              progressOf(state.modules, id),
              solved,
              practiceLength(id),
              new Date().toISOString(),
            ),
          },
        })),
      recordSet: (id, practiceSet, attempt) =>
        set((state) => ({
          modules: {
            ...state.modules,
            [id]: recordSet(
              progressOf(state.modules, id),
              id,
              practiceSet,
              new Date().toISOString(),
              attempt,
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
