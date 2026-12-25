import { MaterialCommunityIcons } from '@expo/vector-icons';

import { PRACTICE_KINDS, PracticeKind, PracticeLevel } from '@/domain/lessons';
import { BottomSheet, HeadphonesIcon, PushButton, useBottomSheet } from '@/shared/design-system';
import { PRACTICE_ICONS, PRACTICE_NAMES } from '@/shared/lesson-progress';
import { controls } from '@/shared/theme';

interface PracticeMilestoneSheetProps {
  levels: readonly PracticeLevel[] | null;
  /** Lleva a los niveles de ese ejercicio, que entran tapando el panel. */
  onPractice: (kind: PracticeKind) => void;
  onClose: () => void;
}

/** "Niveles 1 y 2" */
function levelsLabel(numbers: readonly number[]): string {
  const last = numbers[numbers.length - 1];
  return numbers.length === 1
    ? `Nivel ${last}`
    : `Niveles ${numbers.slice(0, -1).join(', ')} y ${last}`;
}

/**
 * Aviso de la ruta: lo aprendido ya alcanza para un ejercicio de la otra
 * sección. Cada fila lleva directo a sus niveles.
 */
export function PracticeMilestoneSheet({
  levels,
  onPractice,
  onClose,
}: PracticeMilestoneSheetProps) {
  if (levels === null) return null;
  return (
    <BottomSheet
      icon={<HeadphonesIcon size={controls.sheetIconSize} />}
      title="¡Ya puedes practicarlo!"
      subtitle="Con lo que aprendiste ya puedes empezar estos ejercicios."
      dismissLabel="Ahora no"
      onClose={onClose}
    >
      {PRACTICE_KINDS.map((kind) => {
        const numbers = levels.filter((item) => item.kind === kind).map(({ level }) => level);
        return numbers.length === 0 ? null : (
          <PracticeRow key={kind} kind={kind} numbers={numbers} onPractice={onPractice} />
        );
      })}
    </BottomSheet>
  );
}

interface PracticeRowProps {
  kind: PracticeKind;
  numbers: readonly number[];
  onPractice: (kind: PracticeKind) => void;
}

function PracticeRow({ kind, numbers, onPractice }: PracticeRowProps) {
  const { leave } = useBottomSheet();
  return (
    <PushButton
      variant="selectable"
      fullWidth
      yieldsToScroll
      icon={PRACTICE_ICONS[kind]}
      iconPlacement="start"
      label={PRACTICE_NAMES[kind]}
      sublabel={levelsLabel(numbers)}
      trailing={(color) => <MaterialCommunityIcons name="chevron-right" size={26} color={color} />}
      accessibilityLabel={`Practicar ${PRACTICE_NAMES[kind]}: ${levelsLabel(numbers)}`}
      onPress={() => leave(() => onPractice(kind))}
    />
  );
}
