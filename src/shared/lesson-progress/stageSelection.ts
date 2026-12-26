import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { PathModuleId, stageOfModule } from '@/domain/lessons';
import { followOwner, mergeOwned, ownedStorage } from '@/shared/account';

interface StageSelectionState {
  /** Etapa elegida en la pantalla de etapas, pendiente de que el Home la muestre. */
  pending: number | null;
  /** Módulo que el Home debe abrir al llegar a esa etapa (`null`: ninguno). */
  pendingModule: PathModuleId | null;
  /**
   * Última etapa con la que se interactuó (elegirla en la lista o tocar uno de
   * sus módulos). Se guarda en el dispositivo: al abrir la app, la ruta
   * arranca en ella.
   */
  last: number;
  /** Se eligió una etapa en la lista: el Home saltará a ella al volver. */
  select: (index: number) => void;
  /** Se pidió ver un módulo desde otra sección: su etapa, con él abierto. */
  openModule: (id: PathModuleId) => void;
  /** Se interactuó con una etapa desde la propia ruta. */
  touch: (index: number) => void;
  clear: () => void;
}

/**
 * La etapa del Home entre pantallas y entre sesiones. `pending` es el puente
 * con la pantalla de etapas y con Ejercicios (no se persiste); `last` se guarda
 * con MMKV, síncrono, para que la ruta se coloque sin esperar.
 */
export const useStageSelectionStore = create<StageSelectionState>()(
  persist(
    (set) => ({
      pending: null,
      pendingModule: null,
      last: 0,
      select: (index) => set({ pending: index, pendingModule: null, last: index }),
      openModule: (id) => {
        const { number } = stageOfModule(id);
        set({ pending: number, pendingModule: id, last: number });
      },
      touch: (index) => set({ last: index }),
      clear: () => set({ pending: null, pendingModule: null }),
    }),
    {
      name: 'home-stage',
      version: 1,
      storage: createJSONStorage(() => ownedStorage),
      merge: mergeOwned<StageSelectionState>({ pending: null, pendingModule: null, last: 0 }),
      partialize: (state) => ({ last: state.last }),
    },
  ),
);
followOwner(useStageSelectionStore);
