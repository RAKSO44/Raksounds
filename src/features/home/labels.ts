import { ComponentProps } from 'react';
import { MaterialCommunityIcons } from '@expo/vector-icons';

type IconName = ComponentProps<typeof MaterialCommunityIcons>['name'];

/** Ícono de cada módulo de la ruta, por su número. */
const MODULE_ICONS: Record<number, IconName> = {
  1: 'music-clef-treble',
  2: 'metronome',
  3: 'music-note-half',
  4: 'view-week',
  5: 'music-rest-quarter',
  6: 'music-note-quarter-dotted',
  7: 'music',
  8: 'music-note-sixteenth-dotted',
  9: 'file-music',
  10: 'music-clef-bass',
  11: 'stairs-up',
  12: 'music-accidental-sharp',
  13: 'stairs',
  14: 'format-list-numbered',
  15: 'arrow-expand-horizontal',
  16: 'music-accidental-flat',
  17: 'numeric-5-box',
  18: 'key-variant',
  19: 'chart-donut',
};

export function moduleIcon(number: number): IconName {
  return MODULE_ICONS[number] ?? 'music-note';
}

export function feedbackTitle(correct: boolean): string {
  return correct ? '¡Bien hecho!' : 'No es correcto';
}
