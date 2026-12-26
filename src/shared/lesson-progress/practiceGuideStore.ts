import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { PracticeLevel } from '@/domain/lessons';
import {
  clearAnonymous,
  followOwner,
  mergeOwned,
  ownedStorage,
  readAnonymous,
} from '@/shared/account';

const NAME = 'practice-guide';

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
      name: NAME,
      version: 1,
      storage: createJSONStorage(() => ownedStorage),
      merge: mergeOwned<PracticeGuideState>({ announced: [], advised: [] }),
      partialize: ({ announced, advised }) => ({ announced, advised }),
    },
  ),
);

followOwner(usePracticeGuideStore);

/** Lo ya avisado sin cuenta tampoco se repite en la cuenta que recibe ese progreso. */
export function adoptAnonymousGuide(): void {
  const added = readAnonymous<Pick<PracticeGuideState, 'announced' | 'advised'>>(NAME);
  if (added === null) return;
  usePracticeGuideStore.setState(({ announced, advised }) => ({
    announced: [...new Set([...announced, ...added.announced])],
    advised: [...new Set([...advised, ...added.advised])],
  }));
  clearAnonymous(NAME);
}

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
