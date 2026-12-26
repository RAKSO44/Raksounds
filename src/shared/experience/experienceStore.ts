import { useMemo } from 'react';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import {
  ActivityRef,
  ActivityResult,
  createLocalId,
  EMPTY_DATABASE,
  ExperienceDatabase,
  recordActivity as recordInDatabase,
  totalXp,
  XpAward,
  xpOfActivity,
} from '@/domain/experience';
import { mmkvStorage } from '@/shared/storage';

interface ExperienceState {
  database: ExperienceDatabase;
}

/**
 * La base de datos local de la experiencia, guardada en el dispositivo (MMKV).
 * Las tablas y las reglas viven en `domain/experience/`; esto solo las guarda.
 * Es el único punto que cambia cuando el historial pase a Supabase.
 */
export const useExperienceStore = create<ExperienceState>()(
  persist((): ExperienceState => ({ database: EMPTY_DATABASE }), {
    name: 'experience-database',
    version: 1,
    storage: createJSONStorage(() => mmkvStorage),
  }),
);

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
