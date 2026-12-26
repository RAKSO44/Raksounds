import { Exercise, IntervalId } from '../ear-training';
import { isAnswerCorrect, LessonAnswer, LessonExercise, LessonSkill } from '../lessons';
import { isSingingHit, SingingExercise, verdictFor } from '../singing';
import {
  CHORD_FUNCTION_CODES,
  ChordFunctionCode,
  INTERVAL_CODES,
  IntervalCode,
  SONORITY_CODES,
  SonorityCode,
} from './codes';
import { AnswerLog } from './records';

/** `T_EjercicioTipo.Codigo` de las rondas de Ejercicios. */
export const ROUND_SKILLS = {
  interval: 'IntervaloIdentificar',
  note: 'IntervaloEncontrarNota',
  singInterval: 'IntervaloEntonar',
  singNote: 'AcordeNotaEntonar',
} as const;

export type SkillCode = LessonSkill | (typeof ROUND_SKILLS)[keyof typeof ROUND_SKILLS];

/** Qué se respondió. Cada forma va a su tabla de detalle. */
export type AnswerDetail =
  | { readonly kind: 'lesson'; readonly expected: string; readonly given: string }
  | { readonly kind: 'interval'; readonly correct: IntervalCode; readonly chosen: IntervalCode }
  | { readonly kind: 'singInterval'; readonly interval: IntervalCode; readonly cents: number }
  | {
      readonly kind: 'singNote';
      readonly sonority: SonorityCode;
      readonly fn: ChordFunctionCode;
      readonly inversion: number;
      readonly cents: number;
    };

/** En qué momento de la tanda se respondió y qué costó. */
export type AnswerContext = Pick<AnswerLog, 'position' | 'attempt' | 'durationMs' | 'replays'>;

/** Hay muchas respuestas válidas, o se tocaba el pulso. */
const NOT_APPLICABLE = 'No Aplica';

const joined = (items: readonly (string | number)[]) =>
  items.length === 0 ? 'Ninguna' : items.join(',');
/** Sin orden: siempre se escriben igual, para poder agruparlas. */
const joinedSet = (items: readonly (string | number)[]) =>
  joined([...items].sort((a, b) => String(a).localeCompare(String(b), 'en', { numeric: true })));

/** Las notas se ordenan por fichas numeradas ("t0"): se guarda su nombre. */
function tileNames(exercise: LessonExercise, ids: readonly string[]): readonly string[] {
  if (exercise.mechanic !== 'sequence') return ids;
  return ids.map((id) => {
    const tile = exercise.tiles.find((item) => item.id === id);
    return tile?.midi === undefined ? id : tile.label;
  });
}

function expectedAnswer(exercise: LessonExercise): string {
  switch (exercise.mechanic) {
    case 'choice':
    case 'clip-choice':
    case 'tempo-choice':
      return exercise.answer;
    case 'sequence':
      return joined(tileNames(exercise, exercise.answer));
    case 'pick':
    case 'place-bars':
    case 'silence':
    case 'tie':
      return joinedSet(exercise.answer);
    case 'fill-bar':
      return exercise.rule.kind === 'dictation' ? joined(exercise.rule.figures) : NOT_APPLICABLE;
    case 'tap':
      return NOT_APPLICABLE;
  }
}

function givenAnswer(exercise: LessonExercise, answer: LessonAnswer): string {
  switch (answer.kind) {
    case 'option':
      return answer.id;
    case 'sequence':
      return joined(tileNames(exercise, answer.ids));
    case 'set':
      return joinedSet(answer.ids);
    case 'bar':
      return joined(answer.figures);
    case 'bar-lines':
    case 'silenced':
    case 'tied':
      return joinedSet(answer.at);
    case 'tap':
      return NOT_APPLICABLE;
  }
}

export function lessonAnswerLog(
  exercise: LessonExercise,
  answer: LessonAnswer,
  context: AnswerContext,
): AnswerLog {
  return {
    ...context,
    skill: exercise.skill,
    result: isAnswerCorrect(exercise, answer) ? 'Correcto' : 'Incorrecto',
    detail: {
      kind: 'lesson',
      expected: expectedAnswer(exercise),
      given: givenAnswer(exercise, answer),
    },
  };
}

export function intervalAnswerLog(
  exercise: Exercise,
  chosen: IntervalId,
  context: AnswerContext,
): AnswerLog {
  return {
    ...context,
    skill: ROUND_SKILLS[exercise.kind],
    result: chosen === exercise.answer ? 'Correcto' : 'Incorrecto',
    detail: {
      kind: 'interval',
      correct: INTERVAL_CODES[exercise.answer],
      chosen: INTERVAL_CODES[chosen],
    },
  };
}

/** `centsOff`: cuánto se desvió la voz; negativo, más grave. */
export function singingAnswerLog(
  exercise: SingingExercise,
  centsOff: number,
  context: AnswerContext,
): AnswerLog {
  const cents = Math.round(centsOff);
  const verdict = verdictFor(cents);
  return {
    ...context,
    skill: ROUND_SKILLS[exercise.kind],
    result: isSingingHit(verdict) ? 'Correcto' : verdict === 'close' ? 'Casi' : 'Incorrecto',
    detail:
      exercise.kind === 'singInterval'
        ? { kind: 'singInterval', interval: INTERVAL_CODES[exercise.interval], cents }
        : {
            kind: 'singNote',
            sonority: SONORITY_CODES[exercise.sonority],
            fn: CHORD_FUNCTION_CODES[exercise.targetFunction],
            inversion: exercise.inversion,
            cents,
          },
  };
}
