import { PathModule, PracticeKind } from '@/domain/lessons';
import { BottomSheet, CompassIcon } from '@/shared/design-system';
import { controls } from '@/shared/theme';

import { ModuleGuideList } from './ModuleGuideList';

interface PracticeAdviceSheetProps {
  /** El ejercicio al que se quiere entrar, o `null` con el aviso cerrado. */
  mode: PracticeKind | null;
  onPractice: () => void;
  onOpenModule: (module: PathModule) => void;
  onClose: () => void;
}

/**
 * "Antes de empezar": recomienda los módulos de la ruta que usa el ejercicio. Es
 * la MISMA lista que la de la brújula: con dos criterios distintos parecía un
 * error. Tocar uno lleva a verlo; practicar igual siempre es una opción.
 */
export function PracticeAdviceSheet({
  mode,
  onPractice,
  onOpenModule,
  onClose,
}: PracticeAdviceSheetProps) {
  if (mode === null) return null;
  return (
    <BottomSheet
      icon={<CompassIcon size={controls.sheetIconSize} />}
      title="Antes de empezar"
      subtitle="Te ayudará haber visto lo que usa cada nivel. Toca un módulo para ir a él."
      action={{ label: 'Practicar igual', tone: 'secondary', onPress: onPractice }}
      onClose={onClose}
    >
      <ModuleGuideList
        mode={mode}
        onOpen={(module, sheet) => {
          // La ruta es otra pestaña: no tapa el panel, así que este baja.
          sheet.close();
          onOpenModule(module);
        }}
      />
    </BottomSheet>
  );
}
