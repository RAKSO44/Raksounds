import { ComponentProps, useState } from 'react';
import { MaterialCommunityIcons } from '@expo/vector-icons';

import {
  isSetCompleted,
  ModuleId,
  ModuleProgress,
  nextPracticeSet,
  PathModule,
  PracticeSet,
  PracticeSetId,
  practiceSets,
} from '@/domain/lessons';
import { BottomSheet, PushButton, PushButtonTone } from '@/shared/design-system';
import { iconSizes, useTheme } from '@/shared/theme';

interface PracticeSetSheetProps {
  /** El módulo cuya lección se elige; `null` = cerrado. */
  module: PathModule | null;
  /** Color de la etapa del módulo. */
  tone: PushButtonTone;
  progress: ModuleProgress;
  /** Abre la práctica, que entra tapando el panel. */
  onStart: (id: ModuleId, set: PracticeSetId) => void;
  /** El panel ya no se ve. */
  onClose: () => void;
}

/**
 * Panel que sube desde abajo al pulsar Ejercicios en un módulo dividido en
 * lecciones. Abre con la que toca ya elegida: basta con "Empezar". Nada está
 * bloqueado: se puede elegir cualquiera y repetir las hechas (ícono dorado).
 */
export function PracticeSetSheet({ module, onStart, ...props }: PracticeSetSheetProps) {
  const id = module?.lessonId ?? null;
  if (module === null || id === null) return null;
  // Se monta al abrirlo: siempre parte de abajo y con la lección que toca.
  return (
    <OpenSheet
      {...props}
      title={module.title}
      sets={practiceSets(id)}
      initial={nextPracticeSet(props.progress, id)}
      onStart={(set) => onStart(id, set)}
    />
  );
}

interface OpenSheetProps {
  title: string;
  sets: readonly PracticeSet[];
  initial: PracticeSetId | null;
  tone: PushButtonTone;
  progress: ModuleProgress;
  onStart: (set: PracticeSetId) => void;
  onClose: () => void;
}

function OpenSheet({ title, sets, initial, tone, progress, onStart, onClose }: OpenSheetProps) {
  const { colors } = useTheme();
  const [chosenId, setChosenId] = useState(initial);
  const chosen = sets.find((set) => set.id === chosenId) ?? sets[0];
  const action = startLabel(chosen, isSetCompleted(progress, chosen.id));

  return (
    <BottomSheet
      title={title}
      onClose={onClose}
      action={{
        label: action,
        tone,
        accessibilityLabel: `${action}: ${chosen.name}`,
        onPress: () => onStart(chosen.id),
      }}
    >
      {sets.map((set) => {
        const done = isSetCompleted(progress, set.id);
        return (
          <PushButton
            key={set.id}
            variant="selectable"
            tone={tone}
            selected={set.id === chosen.id}
            size="compact"
            fullWidth
            yieldsToScroll
            iconPlacement="start"
            glyph={(color) => (
              <MaterialCommunityIcons
                name={setIcon(set, done)}
                size={iconSizes.lg}
                color={done ? colors.warning : color}
              />
            )}
            label={set.name}
            sublabel={set.topic}
            accessibilityLabel={`${set.name}: ${set.topic}${done ? '. Completada' : ''}`}
            onPress={() => setChosenId(set.id)}
          />
        );
      })}
    </BottomSheet>
  );
}

function setIcon(
  set: PracticeSet,
  done: boolean,
): ComponentProps<typeof MaterialCommunityIcons>['name'] {
  if (set.id === 'mixed') return 'infinity';
  return done ? 'check-circle' : 'play-circle-outline';
}

function startLabel(set: PracticeSet, done: boolean): string {
  if (set.id === 'mixed') return 'Practicar';
  return done ? 'Repetir' : 'Empezar';
}
