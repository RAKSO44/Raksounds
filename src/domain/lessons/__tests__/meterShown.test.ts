import { Meter, meterLabel } from '../../rhythm';
import { Clip } from '../clip';
import { LessonExercise, stimulusClips } from '../exercise';
import { generatePractice } from '../practice';

/**
 * Desde que se enseña el indicador de compás (Módulo 4, Lección 2), nadie tiene
 * que adivinar en qué compás está: se ve escrito o lo dice el enunciado.
 */
const SETS = [
  ['meter', 'lesson2'],
  ['meter', 'mixed'],
  ['rests', 'lesson1'],
  ['rests', 'lesson2'],
  ['rests', 'mixed'],
  ['prolongations', 'lesson1'],
  ['prolongations', 'lesson2'],
  ['prolongations', 'mixed'],
  ['sixEight', 'lesson1'],
  ['sixEight', 'mixed'],
] as const;

/** Los ejercicios que consisten en reconocer el compás. */
const GUESS_THE_METER = [
  'Escucha y elige el compás',
  '¿Qué indicador de compás lleva?',
  'Escucha y pon las barras de compás',
];

const says = ({ prompt }: LessonExercise, meter: Meter) => prompt.includes(meterLabel(meter));
const namesAnyMeter = ({ prompt }: LessonExercise) => /\d\/\d/.test(prompt);
const inBars = (clip: Clip) => clip.kind === 'rhythm' && clip.beatsPerBar !== undefined;

function meterIsKnown(exercise: LessonExercise): boolean {
  switch (exercise.mechanic) {
    case 'choice': {
      const { stimulus } = exercise;
      if (stimulus?.kind === 'pulses') return stimulus.showSignature === true;
      if (stimulus?.kind === 'score') return stimulus.missing !== undefined;
      return !stimulusClips(exercise).some(inBars) || namesAnyMeter(exercise);
    }
    case 'clip-choice':
      return exercise.written !== undefined || namesAnyMeter(exercise);
    case 'tap':
      return exercise.accents === undefined
        ? exercise.pattern !== undefined
        : exercise.accents.showSignature && says(exercise, exercise.accents.meter);
    case 'place-bars':
      return exercise.showSignature;
    case 'fill-bar':
      return exercise.meter !== undefined;
    default:
      return true;
  }
}

it.each(SETS)('%s, %s: el compás siempre se sabe', (module, set) => {
  const unknown = Array.from({ length: 100 }, (_, i) => generatePractice(module, i * 7919 + 1, set))
    .flat()
    .filter((exercise) => !GUESS_THE_METER.includes(exercise.prompt) && !meterIsKnown(exercise))
    .map(({ position, prompt }) => `${position}. ${prompt}`);
  expect([...new Set(unknown)]).toEqual([]);
});

it('el compás que dice "¿en qué pulso está el silencio?" es el que suena', () => {
  for (let seed = 1; seed <= 50; seed += 1) {
    const exercise = generatePractice('rests', seed, 'mixed')[4];
    if (exercise.mechanic !== 'choice') throw new Error(exercise.prompt);
    const [clip] = stimulusClips(exercise);
    if (clip.kind !== 'rhythm') throw new Error();
    expect(exercise.prompt).toContain(`compás de ${clip.beatsPerBar}/4`);
    expect(exercise.options).toHaveLength(clip.beatsPerBar!);
  }
});
