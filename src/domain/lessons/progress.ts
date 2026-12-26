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

/**
 * Ejercicios que hay que resolver para completar una práctica o una lección de
 * `total`. Cuenta lo acertado a la primera y lo corregido, en el momento o en el
 * repaso final (2026-12-25).
 */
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

export function isPracticePassed(solved: number, total: number): boolean {
  return solved >= practicePassScore(total);
}

/** Marca la teoría como completada. Repasarla conserva la fecha original. */
export function completeTheory(progress: ModuleProgress, at: string): ModuleProgress {
  if (progress.theoryCompleted) return progress;
  return { ...progress, theoryCompleted: true, theoryCompletedAt: at };
}

/**
 * Registra un "Repasar fallos": NO es un intento nuevo, es terminar el mismo.
 * `solved` son todos los resueltos del intento, con los del repaso, así que
 * puede completar la práctica. Los aciertos a la primera no cambian.
 */
export function recordReview(
  progress: ModuleProgress,
  solved: number,
  total: number,
  at: string,
): ModuleProgress {
  const passed = isPracticePassed(solved, total);
  return {
    ...progress,
    practiceCompleted: progress.practiceCompleted || passed,
    practiceCompletedAt: progress.practiceCompletedAt ?? (passed ? at : null),
  };
}

/**
 * Registra un intento terminado. Un intento peor que uno anterior NUNCA quita
 * el completado: repetir es para practicar, no un riesgo. `score` son los
 * aciertos a la primera; `solved` suma los corregidos, y es lo que completa.
 */
export function recordPractice(
  progress: ModuleProgress,
  score: number,
  total: number,
  at: string,
  solved = score,
): ModuleProgress {
  const passed = isPracticePassed(solved, total);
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

export interface SetAttempt {
  /** Se resolvió lo necesario para completarla (`isPracticePassed`). */
  readonly passed: boolean;
  /** Es el repaso de los fallos de un intento, no uno nuevo. */
  readonly review: boolean;
}

/**
 * Registra una lección terminada. Con la última que se completa, queda
 * completada la práctica del módulo. La mixta no completa nada.
 */
export function recordSet(
  progress: ModuleProgress,
  id: ModuleId,
  set: PracticeSetId,
  at: string,
  { passed, review }: SetAttempt = { passed: true, review: false },
): ModuleProgress {
  const attempts = progress.attempts + (review ? 0 : 1);
  if (set === 'mixed' || !passed) return { ...progress, attempts };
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

/** La primera de dos fechas ISO; `null` = no pasó. */
function earliest(a: string | null, b: string | null): string | null {
  if (a === null || b === null) return a ?? b;
  return a < b ? a : b;
}

type JoinAttempts = (a: number, b: number) => number;
const sum: JoinAttempts = (a, b) => a + b;

function mergeModule(
  id: ModuleId,
  a: ModuleProgress,
  b: ModuleProgress,
  joinAttempts: JoinAttempts,
): ModuleProgress {
  const completedSets = [...new Set([...(a.completedSets ?? []), ...(b.completedSets ?? [])])];
  const lessons = practiceLessons(id);
  // Una lección en cada lado también completa la práctica.
  const all = lessons.length > 0 && lessons.every((lesson) => completedSets.includes(lesson.id));
  const scores = [a.bestScore, b.bestScore].filter((score) => score !== null);
  return {
    theoryCompleted: a.theoryCompleted || b.theoryCompleted,
    theoryCompletedAt: earliest(a.theoryCompletedAt, b.theoryCompletedAt),
    practiceCompleted: a.practiceCompleted || b.practiceCompleted || all,
    practiceCompletedAt: earliest(a.practiceCompletedAt, b.practiceCompletedAt),
    bestScore: scores.length === 0 ? null : Math.max(...scores),
    lastScore: b.lastScore ?? a.lastScore,
    attempts: joinAttempts(a.attempts, b.attempts),
    ...(completedSets.length > 0 && { completedSets }),
  };
}

/**
 * Une dos progresos (el de la cuenta y el hecho sin ella). Lo completado en
 * cualquiera queda completado: unir nunca quita nada. `joinAttempts`: los intentos
 * se suman, salvo que los dos lados cuenten los mismos (`Math.max`).
 */
export function mergeProgress(
  target: ProgressMap,
  added: ProgressMap,
  joinAttempts: JoinAttempts = sum,
): ProgressMap {
  const merged: ProgressMap = { ...target };
  // Las claves de un ProgressMap son ModuleId; `Object.keys` solo dice string.
  for (const id of Object.keys(added) as ModuleId[]) {
    const mine = target[id];
    const other = progressOf(added, id);
    merged[id] = mine === undefined ? other : mergeModule(id, mine, other, joinAttempts);
  }
  return merged;
}
