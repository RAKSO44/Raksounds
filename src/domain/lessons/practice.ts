import { seededRandom } from '../random';
import { LessonExercise, PromptPart } from './exercise';
import { generateFiguresPractice } from './figuresPractice';
import { generateMeterPractice, generateSixEightPractice } from './meterPractice';
import { generateNotesPractice } from './notesPractice';
import { PracticeSetId } from './practiceSets';
import { generateProlongationsPractice } from './prolongationsPractice';
import { generatePulsePractice } from './pulsePractice';
import { generateRestsPractice } from './restsPractice';
import { ModuleId } from './stages';

/**
 * Genera el intento de práctica de un módulo a partir de una semilla: la misma
 * semilla da los mismos ejercicios. `set` elige la lección en los módulos que
 * se dividen en varias (`practiceSets`); sin ella, la primera.
 */
export function generatePractice(
  id: ModuleId,
  seed: number,
  set: PracticeSetId | null = null,
): LessonExercise[] {
  const random = seededRandom(seed);
  switch (id) {
    case 'notes':
      return generateNotesPractice(random);
    case 'pulse':
      return generatePulsePractice(random);
    case 'figures':
      return generateFiguresPractice(set ?? 'lesson1', random);
    case 'meter':
      return generateMeterPractice(set ?? 'lesson1', random);
    case 'sixEight':
      return generateSixEightPractice(set ?? 'lesson1', random);
    case 'rests':
      return generateRestsPractice(set ?? 'lesson1', random);
    case 'prolongations':
      return generateProlongationsPractice(set ?? 'lesson1', random);
    case 'rhythmPatterns1':
    case 'rhythmPatterns2':
      // La teoría va primero; los ejercicios de estos módulos se diseñan después.
      return [];
  }
}

/** ¿El módulo ya tiene ejercicios? Sin ellos, su entrada de práctica avisa "Próximamente". */
export function hasPractice(id: ModuleId): boolean {
  return practiceLength(id) > 0;
}

/** Lo que distingue a un ejercicio de otro, sin contar el orden de sus opciones. */
function exerciseKey(exercise: LessonExercise): string {
  return JSON.stringify([
    exercise.prompt,
    'answer' in exercise ? exercise.answer : null,
    'stimulus' in exercise ? exercise.stimulus : null,
    exercise.mechanic === 'fill-bar' ? [exercise.given, exercise.rule, exercise.palette] : null,
    exercise.mechanic === 'place-bars' ||
    exercise.mechanic === 'silence' ||
    exercise.mechanic === 'tie'
      ? exercise.figures
      : null,
    exercise.mechanic === 'tap' ? [exercise.bpm, exercise.pattern?.written] : null,
  ]);
}

/** Semillas que se prueban antes de aceptar que un ejercicio no tiene otra variante. */
const VARIANT_TRIES = 20;

/**
 * Otra versión de un ejercicio fallado, para el repaso del final: misma posición
 * y misma mecánica, con otra pregunta siempre que la haya (alguno, como "¿Cuál de
 * estas es la negra?", solo tiene una).
 */
export function generateVariant(
  id: ModuleId,
  set: PracticeSetId | null,
  failed: LessonExercise,
  seed: number,
): LessonExercise {
  let variant = failed;
  for (let i = 0; i < VARIANT_TRIES; i += 1) {
    variant = generatePractice(id, seed + i, set)[failed.position - 1];
    if (exerciseKey(variant) !== exerciseKey(failed)) break;
  }
  return variant;
}

/** Separa las semillas de dos ejercicios del repaso (cada una prueba varias seguidas). */
const REVIEW_SEED_STEP = 1000;

export interface ReviewOptions {
  readonly id: ModuleId;
  readonly set: PracticeSetId | null;
  /** La semilla del intento que se repasa. */
  readonly from: number;
  /** Las posiciones que se fallaron. */
  readonly positions: readonly number[];
  readonly seed: number;
}

/**
 * "Repasar fallos": solo las posiciones que se fallaron, pero NUEVAS. Se repite
 * el tipo de ejercicio, no la respuesta que ya se vio en la corrección.
 */
export function generateReview({
  id,
  set,
  from,
  positions,
  seed,
}: ReviewOptions): LessonExercise[] {
  return generatePractice(id, from, set)
    .filter(({ position }) => positions.includes(position))
    .map((failed) => generateVariant(id, set, failed, seed + failed.position * REVIEW_SEED_STEP));
}

const lengths = new Map<string, number>();

/**
 * Ejercicios de un intento completo del módulo (o de una de sus lecciones). La
 * plantilla es fija, así que no depende de la semilla: se cuenta una vez y se
 * recuerda (la ruta lo pregunta por cada módulo cada vez que se pinta).
 */
export function practiceLength(id: ModuleId, set: PracticeSetId | null = null): number {
  const key = `${id}/${set}`;
  const known = lengths.get(key);
  if (known !== undefined) return known;
  const length = generatePractice(id, 0, set).length;
  lengths.set(key, length);
  return length;
}

/**
 * Lo que se lee antes del primer ejercicio, con "Continuar" debajo, o `null`
 * si el módulo empieza directo. En el Módulo 3 fija la referencia con la que
 * suena todo: el pulso de fondo marca negras. En el del 6/8, que ahí el
 * pulso ya no es la negra.
 */
export function practiceIntro(
  id: ModuleId,
  set: PracticeSetId | null = null,
): readonly PromptPart[] | null {
  switch (id) {
    case 'figures':
      return [
        'Para todos los ejercicios, asumiremos que una negra ',
        { figure: 'quarter' },
        ' siempre vale un pulso.',
      ];
    case 'sixEight':
      return set === 'mixed'
        ? null
        : [
            'Hasta ahora, un pulso era una negra. En 6/8, un pulso es una corchea ',
            { figure: 'eighth' },
            '.',
          ];
    case 'notes':
    case 'pulse':
    case 'meter':
    case 'rests':
    case 'prolongations':
    case 'rhythmPatterns1':
    case 'rhythmPatterns2':
      return null;
  }
}
