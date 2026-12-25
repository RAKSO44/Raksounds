import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { PracticeLevel } from '@/domain/lessons';
import { mmkvStorage } from '@/shared/settings';

const levelKey = ({ kind, level }: PracticeLevel) => `${kind}-${level}`;

interface PracticeGuideState {
  /** Niveles de los que la ruta ya avisó "ya puedes practicar esto". */
  announced: readonly string[];
  /** Niveles en los que ya se recomendó ver antes la ruta y se practicó igual. */
  advised: readonly string[];
  announce: (levels: readonly PracticeLevel[]) => void;
  advise: (level: PracticeLevel) => void;
}

/**
 * Avisos que unen la ruta con la sección Ejercicios. Cada uno sale una sola
 * vez, así que se recuerda en el dispositivo cuáles ya salieron.
 */
export const usePracticeGuideStore = create<PracticeGuideState>()(
  persist(
    (set) => ({
      announced: [],
      advised: [],
      announce: (levels) =>
        set((state) => ({
          announced: [...new Set([...state.announced, ...levels.map(levelKey)])],
        })),
      advise: (level) =>
        set((state) => ({ advised: [...new Set([...state.advised, levelKey(level)])] })),
    }),
    {
      name: 'practice-guide',
      version: 1,
      storage: createJSONStorage(() => mmkvStorage),
      partialize: ({ announced, advised }) => ({ announced, advised }),
    },
  ),
);

/** ¿Ya se recomendó la ruta para este nivel? */
export function wasAdvised(level: PracticeLevel, advised: readonly string[]): boolean {
  return advised.includes(levelKey(level));
}

/** Los niveles de los que aún no se avisó. */
export function notAnnounced(
  levels: readonly PracticeLevel[],
  announced: readonly string[],
): PracticeLevel[] {
  return levels.filter((level) => !announced.includes(levelKey(level)));
}
