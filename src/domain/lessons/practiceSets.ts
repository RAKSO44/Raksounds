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

/**
 * Cómo se divide la práctica de un módulo, en su orden. Vacío: es una sola y
 * se entra directo (los de la Etapa 0).
 */
export function practiceSets(id: ModuleId): readonly PracticeSet[] {
  return id === 'figures' ? FIGURE_SETS : [];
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
