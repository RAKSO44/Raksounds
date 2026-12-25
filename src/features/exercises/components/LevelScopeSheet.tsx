import { useState } from 'react';

import { LevelScope } from '@/domain/ear-training';
import { BottomSheet, PushButton, PushButtonTone } from '@/shared/design-system';

interface LevelScopeSheetProps {
  levelNumber: number;
  /** Lo que añade el nivel ("2ªM y 6ªM"). */
  ownSummary: string;
  tone: PushButtonTone;
  onStart: (scope: LevelScope) => void;
  onClose: () => void;
}

/**
 * Al cantar intervalos, un nivel se puede practicar con todo lo anterior (ya
 * elegido) o solo con lo que añade. Es el mismo panel de las lecciones de la
 * ruta: con lo habitual basta con "Empezar".
 */
export function LevelScopeSheet({
  levelNumber,
  ownSummary,
  tone,
  onStart,
  onClose,
}: LevelScopeSheetProps) {
  const [scope, setScope] = useState<LevelScope>('all');
  const options = [
    {
      id: 'all',
      icon: 'layers-triple',
      label: 'Con los anteriores',
      detail: `Niveles 1 al ${levelNumber}, mezclados`,
    },
    { id: 'own', icon: 'target', label: 'Solo este nivel', detail: ownSummary },
  ] as const;

  return (
    <BottomSheet
      title={`Nivel ${levelNumber}`}
      onClose={onClose}
      action={{ label: 'Empezar', tone: 'secondary', onPress: () => onStart(scope) }}
    >
      {options.map((option) => (
        <PushButton
          key={option.id}
          variant="selectable"
          tone={tone}
          selected={option.id === scope}
          size="compact"
          fullWidth
          yieldsToScroll
          icon={option.icon}
          iconPlacement="start"
          label={option.label}
          sublabel={option.detail}
          accessibilityLabel={`${option.label}: ${option.detail}`}
          onPress={() => setScope(option.id)}
        />
      ))}
    </BottomSheet>
  );
}
