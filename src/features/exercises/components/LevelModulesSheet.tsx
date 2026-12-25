import { ExerciseKind } from '@/domain/ear-training';
import { exerciseModules, PathModule } from '@/domain/lessons';
import { SingingKind } from '@/domain/singing';
import { BottomSheet, CompassIcon } from '@/shared/design-system';
import { controls } from '@/shared/theme';

import { ModuleGuideList } from './ModuleGuideList';

interface LevelModulesSheetProps {
  mode: ExerciseKind | SingingKind;
  /** Lleva a la ruta, que entra tapando el panel. */
  onOpenModule: (module: PathModule) => void;
  onClose: () => void;
}

/** El panel de la brújula: qué módulos de la ruta usa cada nivel. */
export function LevelModulesSheet({ mode, onOpenModule, onClose }: LevelModulesSheetProps) {
  return (
    <BottomSheet
      icon={<CompassIcon size={controls.sheetIconSize} />}
      title="¿Dónde se aprende?"
      subtitle="Lo que usa cada nivel. Toca un módulo para verlo en la ruta."
      dismissLabel="Entendido"
      dismissTone="secondary"
      onClose={onClose}
    >
      <ModuleGuideList
        mode={mode}
        modules={exerciseModules(mode)}
        onOpen={(module, sheet) => sheet.leave(() => onOpenModule(module))}
      />
    </BottomSheet>
  );
}
