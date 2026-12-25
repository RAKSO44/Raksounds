import { PathModule, PracticeKind } from '@/domain/lessons';
import { BottomSheet, CompassIcon } from '@/shared/design-system';
import { controls } from '@/shared/theme';

import { ModuleGuideList } from './ModuleGuideList';

interface PracticeAdviceSheetProps {
  mode: PracticeKind;
  levelNumber: number;
  /** Lo que falta ver en la ruta para ese nivel. */
  modules: readonly PathModule[];
  /** Tras practicar igual viene otro panel (con qué niveles), no la ronda. */
  opensPanel: boolean;
  onPractice: () => void;
  onOpenModule: (module: PathModule) => void;
  onClose: () => void;
}

/**
 * "Antes del nivel 2": al confirmar un nivel, los módulos de la ruta que faltan
 * para llegar preparado. Tocar uno lleva a verlo; practicar igual siempre es
 * una opción.
 */
export function PracticeAdviceSheet({
  mode,
  levelNumber,
  modules,
  opensPanel,
  onPractice,
  onOpenModule,
  onClose,
}: PracticeAdviceSheetProps) {
  return (
    <BottomSheet
      icon={<CompassIcon size={controls.sheetIconSize} />}
      title={`Antes del nivel ${levelNumber}`}
      subtitle="Te ayudará completar esto en la ruta."
      action={{ label: 'Practicar igual', tone: 'secondary', opensPanel, onPress: onPractice }}
      onClose={onClose}
    >
      <ModuleGuideList
        mode={mode}
        // Todos son de este nivel: decir desde cuál se usan sobraría.
        modules={modules.map((module) => ({ module, levels: [] }))}
        onOpen={(module, sheet) => sheet.leave(() => onOpenModule(module))}
      />
    </BottomSheet>
  );
}
