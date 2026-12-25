import { ComponentProps } from 'react';
import type { MaterialCommunityIcons } from '@expo/vector-icons';

import { PracticeKind } from '@/domain/lessons';

/** Nombre de cada tipo de ejercicio, en su sección y en los avisos de la ruta. */
export const PRACTICE_NAMES: Record<PracticeKind, string> = {
  interval: 'Identificación de intervalo',
  note: 'Identificación de nota',
  singInterval: 'Entonación de intervalos',
  singNote: 'Entonación de notas',
};

export const PRACTICE_ICONS: Record<
  PracticeKind,
  ComponentProps<typeof MaterialCommunityIcons>['name']
> = {
  interval: 'ruler',
  note: 'music-note',
  singInterval: 'stairs-up',
  singNote: 'microphone-variant',
};
