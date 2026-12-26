import { useMemo } from 'react';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import {
  ActivityRef,
  ActivityResult,
  createLocalId,
  EMPTY_DATABASE,
  ExperienceDatabase,
  mergeDatabases,
  recordActivity as recordInDatabase,
  totalXp,
  XpAward,
  xpOfActivity,
} from '@/domain/experience';
import {
  clearAnonymous,
  followOwner,
  mergeOwned,
  ownedStorage,
  readAnonymous,
} from '@/shared/account';

interface ExperienceState {
  database: ExperienceDatabase;
}

const NAME = 'experience-database';
const EMPTY: ExperienceState = { database: EMPTY_DATABASE };

/**
 * La base de datos local de la experiencia, guardada en el dispositivo (MMKV).
 * Las tablas y las reglas viven en `domain/experience/`; esto solo las guarda.
 * Cada cuenta tiene la suya, y hay otra para lo hecho sin cuenta.
 */
export const useExperienceStore = create<ExperienceState>()(
  persist((): ExperienceState => EMPTY, {
    name: NAME,
    version: 1,
    storage: createJSONStorage(() => ownedStorage),
    merge: mergeOwned(EMPTY),
  }),
);
followOwner(useExperienceStore);

/** Lo hecho sin cuenta (vacía si nada). */
export function anonymousExperience(): ExperienceDatabase {
  return readAnonymous<ExperienceState>(NAME)?.database ?? EMPTY_DATABASE;
}

/** Pasa lo hecho sin cuenta a la cuenta con la que se entró. */
export function adoptAnonymousExperience(): void {
  const added = anonymousExperience();
  useExperienceStore.setState(({ database }) => ({
    database: mergeDatabases(database, added, new Date()),
  }));
  clearAnonymous(NAME);
}

/**
 * Registra una actividad terminada y devuelve su identificador, para mostrar lo
 * que dio. `localId` es el de su registro de uso: así se unen al subirlos.
 */
export function recordActivity(
  ref: ActivityRef,
  result: ActivityResult,
  localId = createLocalId(Math.random),
): string {
  useExperienceStore.setState(({ database }) =>
    // Un efecto que corriera dos veces no debe pagarla dos veces.
    database.T_ActividadRealizada.some((row) => row.IdentificadorLocal === localId)
      ? {}
      : { database: recordInDatabase(database, ref, result, { localId, now: new Date() }) },
  );
  return localId;
}

export function useTotalXp(): number {
  return useExperienceStore((state) => totalXp(state.database));
}

/** Los puntos de una actividad, por concepto; vacío sin identificador. */
export function useActivityXp(localId: string | undefined): readonly XpAward[] {
  const database = useExperienceStore((state) => state.database);
  return useMemo(
    () => (localId === undefined ? [] : xpOfActivity(database, localId)),
    [database, localId],
  );
}
