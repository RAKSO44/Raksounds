import { MaterialCommunityIcons } from '@expo/vector-icons';

import { lastLevelOf, PRACTICE_KINDS, PracticeKind, PracticeLevel } from '@/domain/lessons';
import { BottomSheet, HeadphonesIcon, PushButton, useBottomSheet } from '@/shared/design-system';
import { PRACTICE_ICONS, PRACTICE_NAMES } from '@/shared/lesson-progress';
import { controls, iconSizes } from '@/shared/theme';

interface PracticeMilestoneSheetProps {
  levels: readonly PracticeLevel[] | null;
  /** Lleva a los niveles de ese ejercicio, que entran tapando el panel. */
  onPractice: (kind: PracticeKind, level: number) => void;
  onClose: () => void;
}

/**
 * "Por ahora, solo el nivel 1", "Ya puedes subir al nivel 2": deja claro hasta
 * dónde se está listo, para que nadie crea que ya lo está para todos.
 */
function levelsLabel(kind: PracticeKind, numbers: readonly number[]): string {
  const [first] = numbers;
  const last = numbers[numbers.length - 1];
  const several = `${numbers.slice(0, -1).join(', ')} y ${last}`;
  if (first > 1) {
    return numbers.length === 1
      ? `Ya puedes subir al nivel ${last}`
      : `Ya puedes subir a los niveles ${several}`;
  }
  if (last === lastLevelOf(kind)) return 'Todos los niveles';
  return numbers.length === 1
    ? `Por ahora, solo el nivel ${last}`
    : `Por ahora, solo los niveles ${several}`;
}

/**
 * Aviso de la ruta: lo aprendido ya alcanza para un ejercicio de la otra
 * sección. Cada fila lleva a sus niveles, con el recién alcanzado ya elegido.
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
      subtitle="Te avisaremos aquí cuando estés listo para los siguientes niveles."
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
  onPractice: (kind: PracticeKind, level: number) => void;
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
      sublabel={levelsLabel(kind, numbers)}
      trailing={(color) => (
        <MaterialCommunityIcons name="chevron-right" size={iconSizes.lg} color={color} />
      )}
      accessibilityLabel={`Practicar ${PRACTICE_NAMES[kind]}: ${levelsLabel(kind, numbers)}`}
      onPress={() => leave(() => onPractice(kind, numbers[0]))}
    />
  );
}
