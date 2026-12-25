import { ExerciseKind, EXERCISE_LEVELS } from '../ear-training';
import { CHORD_LEVELS, SingingKind } from '../singing';
import { hasPractice } from './practice';
import { progressOf, ProgressMap } from './progress';
import { PATH_MODULES, PathModule, PathModuleId } from './stages';

/**
 * Qué conviene haber visto en la ruta antes de cada nivel de la sección
 * Ejercicios. Es una recomendación: nada se bloquea.
 */
export type PracticeKind = ExerciseKind | SingingKind;

export const PRACTICE_KINDS: readonly PracticeKind[] = [
  'interval',
  'note',
  'singInterval',
  'singNote',
];

/** Un nivel de un tipo de ejercicio. */
export interface PracticeLevel {
  readonly kind: PracticeKind;
  readonly level: number;
}

/** El módulo que enseña lo que cada nivel de intervalos añade (`ear-training/levels.ts`). */
const INTERVAL_LEVEL_MODULES: Record<number, PathModuleId> = {
  1: 'intervals1',
  2: 'intervals1',
  3: 'intervals2',
  4: 'intervals2',
  5: 'intervals3',
  6: 'intervals3',
};

/** Lo mismo para cantar notas de un acorde (`singing/chordLevels.ts`). */
const CHORD_LEVEL_MODULES: Record<number, PathModuleId> = {
  1: 'notes',
  2: 'chords',
  3: 'majorMinorChords',
  4: 'inversions',
  5: 'seventhChords',
};

function pathModule(id: PathModuleId): PathModule {
  const module = PATH_MODULES.find((candidate) => candidate.id === id);
  if (module === undefined) throw new RangeError(`Módulo fuera de la ruta: ${id}`);
  return module;
}

/** El módulo que enseña lo propio de un nivel. */
export function moduleOfLevel({ kind, level }: PracticeLevel): PathModule {
  const modules = kind === 'singNote' ? CHORD_LEVEL_MODULES : INTERVAL_LEVEL_MODULES;
  return pathModule(modules[level]);
}

/** Un módulo y todo lo que hace falta antes, en el orden de la ruta. */
export function withPrerequisites(id: PathModuleId): PathModule[] {
  const needed = new Set<PathModuleId>();
  const visit = (current: PathModuleId) => {
    if (needed.has(current)) return;
    needed.add(current);
    pathModule(current).requires.forEach(visit);
  };
  visit(id);
  return PATH_MODULES.filter((module) => needed.has(module.id));
}

/**
 * ¿Ya sabe lo de ese módulo? Lo prueba su práctica, aunque se haya saltado la
 * teoría; si el módulo aún no tiene práctica, basta la teoría.
 */
export function isLearned({ lessonId }: PathModule, progress: ProgressMap): boolean {
  if (lessonId === null) return false;
  const { practiceCompleted, theoryCompleted } = progressOf(progress, lessonId);
  return hasPractice(lessonId) ? practiceCompleted : theoryCompleted;
}

/**
 * Módulos que se ven más tarde en la ruta de lo que el ejercicio exige: para
 * cantar la 7ª de un acorde hacen falta las tríadas, no las funciones armónicas
 * que la ruta explica antes de las cuatríadas.
 */
const EXERCISE_BASE: Partial<Record<PathModuleId, PathModuleId>> = {
  seventhChords: 'majorMinorChords',
};

/** Todo lo que usa un nivel, en el orden de la ruta. */
export function neededModules(level: PracticeLevel): PathModule[] {
  const own = moduleOfLevel(level);
  const base = EXERCISE_BASE[own.id];
  return base === undefined ? withPrerequisites(own.id) : [...withPrerequisites(base), own];
}

/** Los módulos que faltan para llegar preparado a un nivel (vacío: ya está listo). */
export function pendingModules(progress: ProgressMap, level: PracticeLevel): PathModule[] {
  return neededModules(level).filter((module) => !isLearned(module, progress));
}

const levelsOf = (kind: PracticeKind) => (kind === 'singNote' ? CHORD_LEVELS : EXERCISE_LEVELS);

/** El nivel más alto de un tipo de ejercicio. */
export function lastLevelOf(kind: PracticeKind): number {
  return Math.max(...levelsOf(kind).map(({ number }) => number));
}

/** Un módulo de la ruta y los niveles de un ejercicio que lo usan. */
export interface ExerciseModule {
  readonly module: PathModule;
  readonly levels: readonly number[];
}

/** Todos los módulos que usa un ejercicio, en el orden de la ruta. */
export function exerciseModules(kind: PracticeKind): ExerciseModule[] {
  const needs = levelsOf(kind).map(({ number }) => ({
    number,
    ids: new Set(neededModules({ kind, level: number }).map(({ id }) => id)),
  }));
  return PATH_MODULES.map((module) => ({
    module,
    levels: needs.filter(({ ids }) => ids.has(module.id)).map(({ number }) => number),
  })).filter(({ levels }) => levels.length > 0);
}

/** Todos los niveles para los que ya se sabe lo necesario. */
export function readyLevels(progress: ProgressMap): PracticeLevel[] {
  return PRACTICE_KINDS.flatMap((kind) =>
    levelsOf(kind)
      .map(({ number }) => ({ kind, level: number }))
      .filter((level) => pendingModules(progress, level).length === 0),
  );
}
