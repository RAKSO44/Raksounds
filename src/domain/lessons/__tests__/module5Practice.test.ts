import {
  barUnitsOf,
  isRestId,
  Meter,
  meterLabel,
  METERS,
  restIdOf,
  soundsAlike,
  WrittenId,
  writtenFigure,
  writtenItem,
  writtenUnits,
} from '../../rhythm';
import {
  ChoiceExercise,
  isAnswerCorrect,
  judgeFilledBar,
  LessonExercise,
  notationFigures,
  patternSounds,
  silencedFigures,
} from '../exercise';
import { generatePractice, generateVariant, hasPractice } from '../practice';
import { practiceSets, PracticeSetId } from '../practiceSets';
import { judgeTapsOnPulse, TAP_RULES } from '../tapSync';
import { beatIntervalMs } from '../tempo';

const SEEDS = Array.from({ length: 200 }, (_, i) => i * 7919 + 1);
const SETS = ['lesson1', 'lesson2', 'mixed'] as const;
const all = (set: PracticeSetId) => SEEDS.flatMap((seed) => generatePractice('rests', seed, set));
const everything = SETS.flatMap(all);
const FOUR_FOUR = METERS[1];

const ofMechanic = <M extends LessonExercise['mechanic']>(mechanic: M, from = everything) =>
  from.filter(
    (exercise): exercise is Extract<LessonExercise, { mechanic: M }> =>
      exercise.mechanic === mechanic,
  );
const choices = (start: string): ChoiceExercise[] => {
  const found = ofMechanic('choice').filter(({ prompt }) => prompt.startsWith(start));
  expect(found.length).toBeGreaterThan(0);
  return found;
};

const units = (written: readonly WrittenId[]) =>
  written.reduce((sum, id) => sum + writtenUnits(id), 0);
const optionsOf = (exercise: ChoiceExercise) =>
  exercise.options.map((option) => notationFigures(option.notation!));
const answerOf = (exercise: ChoiceExercise) =>
  notationFigures(exercise.options.find(({ id }) => id === exercise.answer)!.notation!);
const alike = (a: readonly WrittenId[], b: readonly WrittenId[]) =>
  soundsAlike(a.map(writtenItem), b.map(writtenItem));

/** Los ritmos que un ejercicio propone tocar, oír o leer (no lo que se pone en una barra). */
function rhythmsOf(exercise: LessonExercise): (readonly WrittenId[])[] {
  switch (exercise.mechanic) {
    case 'choice':
      return exercise.options.flatMap(({ notation }) =>
        notation === undefined ? [] : [notationFigures(notation)],
      );
    case 'clip-choice':
      return exercise.options.map(({ id }) => id.split('-') as WrittenId[]);
    case 'silence':
      return [silencedFigures(exercise.figures, exercise.answer)];
    case 'fill-bar':
      return [exercise.example];
    case 'tap':
      return [exercise.pattern!.written];
    default:
      return [];
  }
}

describe('práctica del Módulo 5 (silencios)', () => {
  it('dos lecciones y una mixta', () => {
    expect(hasPractice('rests')).toBe(true);
    expect(practiceSets('rests').map(({ id }) => id)).toEqual(SETS);
  });

  it('la lección 1 no muestra corcheas ni semicorcheas, ni otro compás que 4/4', () => {
    const text = JSON.stringify(all('lesson1'));
    expect(text).not.toMatch(/eighth|sixteenth|corchea|3\/4/);
  });

  it('nunca un contratiempo: lo que suena entre dos pulsos sigue a algo que sonó', () => {
    for (const rhythm of everything.flatMap(rhythmsOf)) {
      rhythm.forEach((id, index) => {
        if (isRestId(id) || units(rhythm.slice(0, index)) % 4 === 0) return;
        expect(isRestId(rhythm[index - 1])).toBe(false);
      });
    }
  });

  it('el silencio de semicorchea no se reconoce de oído', () => {
    for (const exercise of everything) {
      const byEar =
        exercise.mechanic === 'silence' ||
        exercise.mechanic === 'clip-choice' ||
        exercise.prompt.startsWith('Escucha');
      if (byEar) expect(JSON.stringify(exercise)).not.toContain('sixteenth');
    }
  });

  it('en 3/4 no se ofrece el silencio de blanca', () => {
    for (const exercise of ofMechanic('fill-bar')) {
      if (exercise.meter!.beats === 3) {
        expect([...exercise.palette, ...exercise.example]).not.toContain('rest:half');
      }
    }
  });

  it('una figura y su silencio duran lo mismo, en los dos sentidos', () => {
    for (const exercise of [
      ...choices('¿Qué silencio dura lo mismo'),
      ...choices('¿Qué figura dura lo mismo'),
    ]) {
      if (exercise.stimulus?.kind !== 'notation') throw new Error();
      const [shown] = notationFigures(exercise.stimulus.notation);
      const [right] = answerOf(exercise);
      expect(writtenFigure(right)).toBe(writtenFigure(shown));
      expect(isRestId(right)).toBe(!isRestId(shown));
      const same = optionsOf(exercise).filter(([id]) => writtenUnits(id) === writtenUnits(shown));
      expect(same).toHaveLength(1);
    }
  });

  it('el silencio que falta llena justo el compás, y ningún otro', () => {
    for (const exercise of choices('¿Qué silencio falta')) {
      if (exercise.stimulus?.kind !== 'score') throw new Error();
      const { figures, meter, missing } = exercise.stimulus;
      expect(missing).toBe(exercise.answer);
      const filling = optionsOf(exercise).filter(
        ([id]) => units([...figures, id]) === barUnitsOf(meter),
      );
      expect(filling).toEqual([[exercise.answer]]);
    }
  });

  it('"¿cuál llena justo?": falta en una, sobra en otra', () => {
    for (const exercise of choices('¿Cuál de estos llena')) {
      const capacity = barUnitsOf(exercise.meter!);
      const totals = optionsOf(exercise).map(units);
      expect(totals.filter((total) => total === capacity)).toHaveLength(1);
      expect(Math.min(...totals)).toBeLessThan(capacity);
      expect(Math.max(...totals)).toBeGreaterThan(capacity);
      expect(units(answerOf(exercise))).toBe(capacity);
    }
  });

  it('de oído, nunca dos opciones que suenen igual', () => {
    const byEar = [
      ...choices('Escucha y elige').map(optionsOf),
      ...ofMechanic('clip-choice').map(rhythmsOf),
    ];
    for (const options of byEar) {
      expect(options).toHaveLength(3);
      options.forEach((a, i) =>
        options.slice(i + 1).forEach((b) => {
          expect(units(a)).toBe(units(b));
          expect(alike(a, b)).toBe(false);
        }),
      );
    }
  });

  it('"¿en cuál hay silencio?": solo la respuesta tiene', () => {
    for (const exercise of ofMechanic('clip-choice')) {
      const withRest = exercise.options.filter(({ id }) => id.includes('rest:'));
      expect(withRest.map(({ id }) => id)).toEqual([exercise.answer]);
      expect(withRest[0].reveal).toBe('Hay');
    }
  });

  it('"¿en qué pulso?": suenan todos menos ese', () => {
    for (const exercise of choices('Escucha: ¿en qué pulso')) {
      if (exercise.stimulus?.kind !== 'clips') throw new Error();
      const { clip } = exercise.stimulus.clips[0];
      if (clip.kind !== 'rhythm') throw new Error();
      const beats = clip.beatsPerBar!;
      const beatMs = clip.pulseOnsetsMs![1];
      const heard = clip.notes.map(({ atMs }) => Math.round(atMs / beatMs) - beats + 1);
      const expected = Array.from({ length: beats }, (_, i) => i + 1).filter(
        (beat) => String(beat) !== exercise.answer,
      );
      expect(heard).toEqual(expected);
    }
  });

  it('silenciar: llena su compás, la primera suena y se califica sin importar el orden', () => {
    const exercises = ofMechanic('silence');
    for (const exercise of exercises) {
      expect(units(exercise.figures)).toBe(barUnitsOf(exercise.meter));
      expect(exercise.answer).not.toContain(0);
    }
    const two = exercises.find(({ answer }) => answer.length === 2)!;
    const judge = (at: number[]) => isAnswerCorrect(two, { kind: 'silenced', at });
    expect(judge([...two.answer].reverse())).toBe(true);
    expect(judge([two.answer[0]])).toBe(false);
    expect(judge([0, ...two.answer])).toBe(false);
  });

  it('llenar: hacen falta notas y silencios, y el número justo si se pide', () => {
    const exercise = ofMechanic('fill-bar', all('lesson1'))[0];
    expect(judgeFilledBar(exercise, ['half', 'rest:half'])).toBe(true);
    expect(judgeFilledBar(exercise, ['half', 'half'])).toBe(false);
    expect(judgeFilledBar(exercise, ['rest:half', 'rest:half'])).toBe(false);
    expect(judgeFilledBar(exercise, ['half', 'rest:quarter'])).toBe(false);
    const two = { ...exercise, rule: { kind: 'rests', count: 2 } as const };
    expect(judgeFilledBar(two, ['half', 'rest:half'])).toBe(false);
    expect(judgeFilledBar(two, ['half', 'rest:quarter', 'rest:quarter'])).toBe(true);
  });

  it('dictado: vale cualquier escritura que suene igual, no una nota más larga', () => {
    const exercise = ofMechanic('fill-bar').find(({ rule }) => rule.kind === 'dictation')!;
    const cut = {
      ...exercise,
      capacity: 16,
      given: [],
      rule: {
        kind: 'dictation',
        figures: ['quarter', 'rest:quarter', 'eighth', 'eighth', 'quarter'],
      },
    } as const;
    const judge = (...written: WrittenId[]) => judgeFilledBar(cut, written);
    expect(judge('quarter', 'rest:quarter', 'eighth', 'eighth', 'quarter')).toBe(true);
    expect(judge('quarter', 'rest:eighth', 'rest:eighth', 'eighth', 'eighth', 'quarter')).toBe(
      true,
    );
    expect(judge('half', 'eighth', 'eighth', 'quarter')).toBe(false);
    expect(judge('rest:quarter', 'quarter', 'eighth', 'eighth', 'quarter')).toBe(false);
  });

  it('la variante de un fallo conserva posición y mecánica', () => {
    for (const set of SETS) {
      for (const failed of generatePractice('rests', 5, set)) {
        const variant = generateVariant('rests', set, failed, 1005);
        expect(variant.position).toBe(failed.position);
        expect(variant.mechanic).toBe(failed.mechanic);
      }
    }
  });
});

describe('tocar un ritmo y callar en sus silencios', () => {
  const START = 1000;
  const cases = [
    ...new Map(
      ofMechanic('tap').map(({ bpm, taps, pattern }) => [
        `${meterLabel(pattern!.meter)} ${pattern!.written.join(' ')} a ${bpm}`,
        { bpm, taps, sounding: patternSounds(pattern!) },
      ]),
    ),
  ];

  /** Los instantes en que se toca: los pulsos `beats`, con `latency` ms de retraso. */
  const judge = (
    { bpm, sounding }: { bpm: number; sounding: boolean[] },
    beats: number[],
    latency = 0,
  ) =>
    judgeTapsOnPulse(
      START,
      bpm,
      beats.map((beat) => START + beat * beatIntervalMs(bpm) + latency),
      sounding,
    ).passed;
  /** Los `count` primeros pulsos que suenan, desde el compás `from`. */
  const right = (sounding: boolean[], count: number, from = 1) =>
    Array.from({ length: sounding.length * (from + 3) }, (_, beat) => beat)
      .filter((beat) => beat >= from * sounding.length && sounding[beat % sounding.length])
      .slice(0, count);

  it.each(cases)('%s: bien tocado, también con el retraso del equipo', (_, exercise) => {
    const beats = right(exercise.sounding, exercise.taps);
    for (const latency of [0, 120, TAP_RULES.latency.maxMs]) {
      expect(judge(exercise, beats, latency)).toBe(true);
    }
    // Se puede empezar por cualquiera de sus notas.
    expect(judge(exercise, right(exercise.sounding, exercise.taps + 1).slice(1))).toBe(true);
  });

  it.each(cases)('%s: tocar todos los pulsos, silencios incluidos, no vale', (_, exercise) => {
    for (const from of [0, 1, 2, 3, 4]) {
      const every = Array.from({ length: exercise.taps }, (_unused, i) => from + i);
      expect(judge(exercise, every)).toBe(false);
    }
  });

  it('sin ritmo, todos los pulsos suenan (el TAP de siempre)', () => {
    const meter: Meter = FOUR_FOUR;
    expect(
      patternSounds({ meter, written: ['quarter', restIdOf('quarter')], follow: true }),
    ).toEqual([true, false]);
    const taps = [2, 3, 4, 5].map((beat) => START + beat * beatIntervalMs(80));
    expect(judgeTapsOnPulse(START, 80, taps)).toEqual(judgeTapsOnPulse(START, 80, taps, [true]));
  });
});
