import { PathModule } from '@/domain/lessons';
import { ConfirmDialog } from '@/shared/design-system';

import { moduleNumbersLabel } from '../labels';

interface PracticeAdviceDialogProps {
  /** Los módulos que faltan, o `null` con el aviso cerrado. */
  pending: readonly PathModule[] | null;
  onPractice: () => void;
  onOpenPath: () => void;
  onClose: () => void;
}

/**
 * "Te conviene ver antes…": recomienda los módulos de la ruta que enseñan lo
 * que el ejercicio da por sabido. Practicar igual siempre es una opción; ir a
 * la ruta, solo si alguno de esos módulos ya existe.
 */
export function PracticeAdviceDialog({
  pending,
  onPractice,
  onOpenPath,
  onClose,
}: PracticeAdviceDialogProps) {
  const modules = pending ?? [];
  const available = modules.some((module) => module.lessonId !== null);
  return (
    <ConfirmDialog
      visible={pending !== null}
      title="Antes de empezar"
      message={`Te recomendamos ver primero ${moduleNumbersLabel(modules)} de la ruta.`}
      confirmLabel="Practicar"
      confirmTone="secondary"
      cancelLabel={available ? 'Ver la ruta' : undefined}
      onConfirm={onPractice}
      onCancel={available ? onOpenPath : onClose}
      onDismiss={onClose}
    />
  );
}
