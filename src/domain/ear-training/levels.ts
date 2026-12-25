import { IntervalId } from './intervals';

/**
 * Niveles de dificultad de una ronda.
 *
 * Son ACUMULATIVOS: cada nivel añade intervalos a los del anterior, de modo que
 * el último los reúne todos. El contenido lo fijó el usuario (2026-12-23): las
 * referencias más estables (8ª, 5ª y unísono), la 3ª mayor, 2ª y 6ª mayores,
 * 4ª justa y 7ª mayor, la 3ª menor y, para cerrar, el tritono. La 2ª, la 6ª y
 * la 7ª menores NO están en ningún nivel, a propósito.
 */

export type LevelTier = 'easy' | 'medium' | 'hard';

export interface ExerciseLevel {
  /** Número visible del nivel (1–6). Es también su identificador en las rutas. */
  readonly number: number;
  /** Intervalos que ESTE nivel incorpora respecto al anterior. */
  readonly added: readonly IntervalId[];
  /** Todos los intervalos que pueden salir en el nivel (acumulado). */
  readonly intervals: readonly IntervalId[];
  /** Franja de dificultad; la UI la traduce a color. */
  readonly tier: LevelTier;
}

const LEVEL_STEPS: readonly { added: readonly IntervalId[]; tier: LevelTier }[] = [
  { added: ['P8', 'P5', 'P1'], tier: 'easy' },
  { added: ['M3'], tier: 'easy' },
  { added: ['M2', 'M6'], tier: 'medium' },
  { added: ['P4', 'M7'], tier: 'medium' },
  { added: ['m3'], tier: 'hard' },
  { added: ['TT'], tier: 'hard' },
];

export const EXERCISE_LEVELS: readonly ExerciseLevel[] = LEVEL_STEPS.reduce<ExerciseLevel[]>(
  (levels, step, index) => {
    const previous = levels[index - 1]?.intervals ?? [];
    levels.push({
      number: index + 1,
      added: step.added,
      intervals: [...previous, ...step.added],
      tier: step.tier,
    });
    return levels;
  },
  [],
);

export const LAST_LEVEL_NUMBER = EXERCISE_LEVELS.length;

/** Nivel por su número, o `null` si no existe (p. ej. un parámetro de ruta inválido). */
export function levelByNumber(levelNumber: number): ExerciseLevel | null {
  return EXERCISE_LEVELS.find((level) => level.number === levelNumber) ?? null;
}

/**
 * Qué intervalos entran en la ronda: los del nivel y todos los anteriores
 * (`all`), o solo los que ESE nivel añade (`own`). Lo segundo se ofrece
 * únicamente al cantar: al identificar, un nivel de un solo intervalo tendría
 * siempre la misma respuesta.
 */
export type LevelScope = 'all' | 'own';

export function intervalsInScope(level: ExerciseLevel, scope: LevelScope): readonly IntervalId[] {
  return scope === 'own' ? level.added : level.intervals;
}

/** El primer nivel no tiene anteriores: ahí los dos alcances son el mismo. */
export function hasScopeChoice(level: ExerciseLevel): boolean {
  return level.intervals.length > level.added.length;
}

/** Valida un alcance llegado de fuera (parámetro de ruta). */
export function parseLevelScope(value: string | undefined): LevelScope {
  return value === 'own' ? 'own' : 'all';
}
