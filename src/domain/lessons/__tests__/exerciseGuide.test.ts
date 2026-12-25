import { EXERCISE_LEVELS } from '../../ear-training';
import { CHORD_LEVELS } from '../../singing';
import {
  exerciseModules,
  lastLevelOf,
  moduleOfLevel,
  pendingModules,
  PRACTICE_KINDS,
  readyLevels,
  withPrerequisites,
} from '../exerciseGuide';
import { EMPTY_PROGRESS } from '../progress';
import { PATH_MODULES } from '../stages';

const LEARNED = { ...EMPTY_PROGRESS, theoryCompleted: true, practiceCompleted: true };
const ids = (modules: readonly { id: string }[]) => modules.map((module) => module.id);

describe('orden de la ruta', () => {
  it('ningún módulo usa un tema que se enseña después', () => {
    const seen = new Set<string>();
    for (const module of PATH_MODULES) {
      for (const needed of module.requires) {
        expect(`${module.id} ← ${needed}: ${seen.has(needed)}`).toBe(
          `${module.id} ← ${needed}: true`,
        );
      }
      seen.add(module.id);
    }
    expect(seen.size).toBe(PATH_MODULES.length);
  });

  it('las notas, los intervalos y los acordes no exigen ritmo ni pentagrama', () => {
    expect(ids(withPrerequisites('progressions'))).toEqual([
      'notes',
      'steps',
      'accidentals',
      'majorScale',
      'degrees',
      'intervals1',
      'intervals2',
      'intervals3',
      'minorScale',
      'chords',
      'majorMinorChords',
      'dimAugChords',
      'keys',
      'diatonicChords',
      'functions',
      'progressions',
    ]);
  });
});

describe('qué ver antes de cada ejercicio', () => {
  it('todo nivel tiene su módulo, y nunca uno anterior al del nivel de antes', () => {
    for (const kind of PRACTICE_KINDS) {
      const levels = kind === 'singNote' ? CHORD_LEVELS : EXERCISE_LEVELS;
      const numbers = levels.map(({ number }) => moduleOfLevel({ kind, level: number }).number);
      expect(numbers).toEqual([...numbers].sort((a, b) => a - b));
    }
  });

  it('sin nada hecho, para identificar intervalos falta todo el camino', () => {
    expect(ids(pendingModules({}, { kind: 'interval', level: 1 }))).toEqual([
      'notes',
      'steps',
      'accidentals',
      'majorScale',
      'degrees',
      'intervals1',
    ]);
  });

  it('cantar notas de un acorde usa también los intervalos, y dice desde qué nivel', () => {
    const levels = Object.fromEntries(
      exerciseModules('singNote').map((item) => [item.module.id, item.levels]),
    );
    expect(levels).toEqual({
      notes: [1, 2, 3, 4, 5],
      steps: [2, 3, 4, 5],
      accidentals: [2, 3, 4, 5],
      majorScale: [2, 3, 4, 5],
      degrees: [2, 3, 4, 5],
      intervals1: [2, 3, 4, 5],
      intervals2: [2, 3, 4, 5],
      intervals3: [2, 3, 4, 5],
      chords: [2, 3, 4, 5],
      majorMinorChords: [3, 4, 5],
      inversions: [4],
      // Sin las funciones armónicas: para oír una 7ª no hacen falta.
      seventhChords: [5],
    });
  });

  it('sabe cuál es el último nivel de cada ejercicio', () => {
    expect(PRACTICE_KINDS.map(lastLevelOf)).toEqual([6, 6, 6, 5]);
  });

  it('con la práctica del Módulo 1 ya se puede cantar una nota igual, y nada más', () => {
    expect(readyLevels({})).toEqual([]);
    expect(readyLevels({ notes: LEARNED })).toEqual([{ kind: 'singNote', level: 1 }]);
    // Leer la teoría sin practicar no basta donde hay práctica.
    expect(readyLevels({ notes: { ...EMPTY_PROGRESS, theoryCompleted: true } })).toEqual([]);
  });
});
