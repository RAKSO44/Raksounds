import { PracticeSetId, practiceLessons, practiceSets } from './practiceSets';
import { ModuleId } from './stages';

/**
 * Progreso por módulo. Nada se bloquea: se puede entrar a cualquier módulo, a
 * su teoría o a su práctica, en cualquier orden; el progreso solo indica qué se
 * ha hecho. Todo puro: el almacenamiento lo pone la feature.
 */

/**
 * Proporción de aciertos que completa una práctica. Cada módulo tiene los
 * ejercicios que su lección pide (no siempre 15), así que el corte es un
 * porcentaje: 12/15, 9/11…
 */
export const PRACTICE_PASS_RATIO = 0.8;

/** Aciertos mínimos para completar una práctica de `total` ejercicios. */
export function practicePassScore(total: number): number {
  return Math.ceil(total * PRACTICE_PASS_RATIO);
}

export interface ModuleProgress {
  readonly theoryCompleted: boolean;
  /** ISO de la primera vez que se completó; repasar no la cambia. */
  readonly theoryCompletedAt: string | null;
  readonly practiceCompleted: boolean;
  readonly practiceCompletedAt: string | null;
  readonly bestScore: number | null;
  readonly lastScore: number | null;
  readonly attempts: number;
  /**
   * Lecciones de práctica terminadas, en los módulos que se dividen en varias.
   * Opcional: el progreso guardado antes de que existieran no lo trae.
   */
  readonly completedSets?: readonly PracticeSetId[];
}

export type ProgressMap = Partial<Record<ModuleId, ModuleProgress>>;

export const EMPTY_PROGRESS: ModuleProgress = {
  theoryCompleted: false,
  theoryCompletedAt: null,
  practiceCompleted: false,
  practiceCompletedAt: null,
  bestScore: null,
  lastScore: null,
  attempts: 0,
};

export function progressOf(map: ProgressMap, id: ModuleId): ModuleProgress {
  return map[id] ?? EMPTY_PROGRESS;
}

export function isPracticePassed(score: number, total: number): boolean {
  return score >= practicePassScore(total);
}

/** Marca la teoría como completada. Repasarla conserva la fecha original. */
export function completeTheory(progress: ModuleProgress, at: string): ModuleProgress {
  if (progress.theoryCompleted) return progress;
  return { ...progress, theoryCompleted: true, theoryCompletedAt: at };
}

/**
 * Registra un "Reintentar fallos": NO es un intento nuevo, es terminar el
 * mismo. `score` ya es el total del intento (aciertos de antes + los
 * recuperados), así que puede completar la práctica.
 */
export function recordRetry(
  progress: ModuleProgress,
  score: number,
  total: number,
  at: string,
): ModuleProgress {
  const passed = isPracticePassed(score, total);
  return {
    ...progress,
    lastScore: score,
    bestScore: Math.max(progress.bestScore ?? 0, score),
    practiceCompleted: progress.practiceCompleted || passed,
    practiceCompletedAt: progress.practiceCompletedAt ?? (passed ? at : null),
  };
}

/**
 * Registra un intento terminado. Un intento peor que uno anterior NUNCA quita
 * el completado: repetir es para practicar, no un riesgo.
 */
export function recordPractice(
  progress: ModuleProgress,
  score: number,
  total: number,
  at: string,
): ModuleProgress {
  const passed = isPracticePassed(score, total);
  return {
    ...progress,
    attempts: progress.attempts + 1,
    lastScore: score,
    bestScore: Math.max(progress.bestScore ?? 0, score),
    practiceCompleted: progress.practiceCompleted || passed,
    practiceCompletedAt: progress.practiceCompletedAt ?? (passed ? at : null),
  };
}

/**
 * ¿Lección terminada? Quien completó la práctica del módulo cuando era una sola
 * las conserva todas como hechas.
 */
export function isSetCompleted(progress: ModuleProgress, set: PracticeSetId): boolean {
  if (set === 'mixed') return false;
  return progress.practiceCompleted || (progress.completedSets ?? []).includes(set);
}

/**
 * Cuáles de las lecciones de un módulo están terminadas, en su orden (vacío si
 * su práctica no se divide). Se pueden hacer salteadas: con cuántas van no basta.
 */
export function lessonCompletion(progress: ModuleProgress, id: ModuleId): boolean[] {
  return practiceLessons(id).map((set) => isSetCompleted(progress, set.id));
}

/** Lo que toca ahora: la primera lección pendiente o, con todas hechas, la mixta. */
export function nextPracticeSet(progress: ModuleProgress, id: ModuleId): PracticeSetId | null {
  return practiceSets(id).find((set) => !isSetCompleted(progress, set.id))?.id ?? null;
}

/**
 * Registra una lección terminada. No hay nota mínima: los fallos se repiten
 * hasta acertarlos, así que terminarla es completarla. Con la última, se
 * completa la práctica del módulo.
 */
export function recordSet(
  progress: ModuleProgress,
  id: ModuleId,
  set: PracticeSetId,
  at: string,
): ModuleProgress {
  const attempts = progress.attempts + 1;
  if (set === 'mixed') return { ...progress, attempts };
  const completedSets = [...new Set([...(progress.completedSets ?? []), set])];
  const all = practiceLessons(id).every((lesson) => completedSets.includes(lesson.id));
  return {
    ...progress,
    attempts,
    completedSets,
    practiceCompleted: progress.practiceCompleted || all,
    practiceCompletedAt: progress.practiceCompletedAt ?? (all ? at : null),
  };
}
