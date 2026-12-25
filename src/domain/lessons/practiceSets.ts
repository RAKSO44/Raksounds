import { ModuleId } from './stages';

/** Las lecciones en que se divide la práctica de un módulo, y la que las mezcla. */
export type PracticeSetId = 'lesson1' | 'lesson2' | 'lesson3' | 'mixed';

export interface PracticeSet {
  readonly id: PracticeSetId;
  /** "Lección 1", "Práctica mixta". */
  readonly name: string;
  /** Lo que se practica en ella. */
  readonly topic: string;
}

const FIGURE_SETS: readonly PracticeSet[] = [
  { id: 'lesson1', name: 'Lección 1', topic: 'Redonda, blanca y negra' },
  { id: 'lesson2', name: 'Lección 2', topic: 'Corchea' },
  { id: 'lesson3', name: 'Lección 3', topic: 'Semicorchea' },
  { id: 'mixed', name: 'Práctica mixta', topic: 'Todas las figuras' },
];

const METER_SETS: readonly PracticeSet[] = [
  { id: 'lesson1', name: 'Lección 1', topic: 'El compás y el pulso fuerte' },
  { id: 'lesson2', name: 'Lección 2', topic: 'El indicador: 3/4 y 4/4' },
  { id: 'mixed', name: 'Práctica mixta', topic: 'Compases de 3/4 y 4/4' },
];

const REST_SETS: readonly PracticeSet[] = [
  { id: 'lesson1', name: 'Lección 1', topic: 'Silencios de redonda, blanca y negra' },
  { id: 'lesson2', name: 'Lección 2', topic: 'Silencios de corchea y semicorchea' },
  { id: 'mixed', name: 'Práctica mixta', topic: 'Todos los silencios, en 3/4 y 4/4' },
];

const PROLONGATION_SETS: readonly PracticeSet[] = [
  { id: 'lesson1', name: 'Lección 1', topic: 'El puntillo' },
  { id: 'lesson2', name: 'Lección 2', topic: 'La ligadura' },
  { id: 'mixed', name: 'Práctica mixta', topic: 'Puntillo y ligadura, en 3/4 y 4/4' },
];

const SIX_EIGHT_SETS: readonly PracticeSet[] = [
  { id: 'lesson1', name: 'Lección 1', topic: 'El 6/8' },
  { id: 'mixed', name: 'Práctica mixta', topic: '3/4, 4/4 y 6/8' },
];

/**
 * Cómo se divide la práctica de un módulo, en su orden. Vacío: es una sola y
 * se entra directo (los de la Etapa 0).
 */
export function practiceSets(id: ModuleId): readonly PracticeSet[] {
  switch (id) {
    case 'figures':
      return FIGURE_SETS;
    case 'meter':
      return METER_SETS;
    case 'rests':
      return REST_SETS;
    case 'prolongations':
      return PROLONGATION_SETS;
    case 'sixEight':
      return SIX_EIGHT_SETS;
    default:
      return [];
  }
}

/** Solo las lecciones: las que hay que terminar para completar la práctica. */
export function practiceLessons(id: ModuleId): readonly PracticeSet[] {
  return practiceSets(id).filter((set) => set.id !== 'mixed');
}

/**
 * La lección que pide un enlace. Si no la dice o no existe, la primera; `null`
 * en un módulo cuya práctica no se divide.
 */
export function practiceSetOf(id: ModuleId, raw: string | undefined): PracticeSet | null {
  const sets = practiceSets(id);
  return sets.find((set) => set.id === raw) ?? sets[0] ?? null;
}
