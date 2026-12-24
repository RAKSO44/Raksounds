import { ComponentProps } from 'react';
import { MaterialCommunityIcons } from '@expo/vector-icons';

import { PathModuleId } from '@/domain/lessons';

type IconName = ComponentProps<typeof MaterialCommunityIcons>['name'];

/** Ícono de cada módulo de la ruta. */
const MODULE_ICONS: Record<PathModuleId, IconName> = {
  notes: 'music-clef-treble',
  pulse: 'metronome',
  figures: 'music-note-half',
  meter: 'view-week',
  rests: 'music-rest-quarter',
  prolongations: 'music-note-quarter-dotted',
  steps: 'stairs-up',
  accidentals: 'music-accidental-sharp',
  majorScale: 'stairs',
  degrees: 'format-list-numbered',
  intervals1: 'arrow-expand-horizontal',
  intervals2: 'ruler',
  intervals3: 'arrow-collapse-horizontal',
  minorScale: 'music-accidental-flat',
  pentatonics: 'numeric-5-box',
  sixEight: 'numeric-6-box',
  rhythmPatterns1: 'music-note-sixteenth',
  rhythmPatterns2: 'music-note-eighth',
  rhythmPatterns3: 'music-note-sixteenth-dotted',
  chords: 'layers-triple',
  majorMinorChords: 'music',
  arpeggios: 'chart-line-variant',
  inversions: 'swap-vertical',
  dimAugChords: 'arrow-expand',
  keys: 'key-variant',
  diatonicChords: 'music-box-multiple',
  functions: 'triangle-outline',
  progressions: 'sync',
  seventhChords: 'numeric-7-box',
  otherMinorScales: 'palette-swatch',
  circleOfFifths: 'chart-donut',
  staff: 'format-line-spacing',
  keySignatures: 'music-clef-bass',
  chartAnatomy: 'file-music',
  chartRhythm: 'playlist-music',
  dynamics: 'volume-high',
  articulations: 'music-circle',
  repeats: 'repeat-variant',
  jumps: 'redo-variant',
  fullReading: 'book-music',
};

export function moduleIcon(id: PathModuleId): IconName {
  return MODULE_ICONS[id];
}

export function feedbackTitle(correct: boolean): string {
  return correct ? '¡Bien hecho!' : 'No es correcto';
}
