import { PRACTICE_KINDS, PracticeLevel } from '@/domain/lessons';
import { ConfirmDialog } from '@/shared/design-system';
import { PRACTICE_NAMES } from '@/shared/lesson-progress';

interface PracticeMilestoneDialogProps {
  levels: readonly PracticeLevel[] | null;
  onPractice: () => void;
  onClose: () => void;
}

/** "Identificación de intervalo (niveles 1 y 2)", un tipo de ejercicio por línea. */
function milestoneLines(levels: readonly PracticeLevel[]): string[] {
  return PRACTICE_KINDS.flatMap((kind) => {
    const numbers = levels.filter((item) => item.kind === kind).map(({ level }) => level);
    if (numbers.length === 0) return [];
    const last = numbers[numbers.length - 1];
    const which =
      numbers.length === 1
        ? `nivel ${last}`
        : `niveles ${numbers.slice(0, -1).join(', ')} y ${last}`;
    return [`• ${PRACTICE_NAMES[kind]} (${which})`];
  });
}

/** Aviso de la ruta: lo aprendido ya alcanza para un ejercicio de la otra sección. */
export function PracticeMilestoneDialog({
  levels,
  onPractice,
  onClose,
}: PracticeMilestoneDialogProps) {
  return (
    <ConfirmDialog
      visible={levels !== null}
      title="¡Ya puedes practicarlo!"
      message={`Ya conoces lo necesario para empezar con:\n${milestoneLines(levels ?? []).join('\n')}`}
      confirmLabel="Practicar"
      confirmTone="secondary"
      cancelLabel="Ahora no"
      onConfirm={onPractice}
      onCancel={onClose}
    />
  );
}
