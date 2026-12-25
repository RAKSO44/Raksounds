import {
  barUnitsOf,
  FIGURES,
  isTied,
  isTiedId,
  itemUnits,
  meterLabel,
  sounds,
  soundsAlike,
  WrittenId,
  writtenItem,
  writtenUnits,
} from '../../rhythm';
import {
  ChoiceExercise,
  FillBarExercise,
  isAnswerCorrect,
  judgeFilledBar,
  LessonExercise,
  notationFigures,
  patternSlots,
  patternSounds,
  tiedFigures,
} from '../exercise';
import { meterClip } from '../meterTheory';
import { generatePractice, generateVariant, hasPractice } from '../practice';
import { practiceSets, PracticeSetId } from '../practiceSets';
import { judgeTapsOnPulse, TAP_RULES } from '../tapSync';
import { beatIntervalMs } from '../tempo';

const SEEDS = Array.from({ length: 200 }, (_, i) => i * 7919 + 1);
const SETS = ['lesson1', 'lesson2', 'mixed'] as const;
const all = (set: PracticeSetId) =>
  SEEDS.flatMap((seed) => generatePractice('prolongations', seed, set));
const everything = SETS.flatMap(all);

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
  exercise.options.map(({ notation }) => notationFigures(notation!));
const answerOf = (exercise: ChoiceExercise) =>
  notationFigures(exercise.options.find(({ id }) => id === exercise.answer)!.notation!);
const shownIn = ({ stimulus }: ChoiceExercise) => {
  if (stimulus?.kind !== 'notation') throw new Error();
  return notationFigures(stimulus.notation);
};
const soundsOf = (written: readonly WrittenId[]) => sounds(written.map(writtenItem));
const alike = (a: readonly WrittenId[], b: readonly WrittenId[]) =>
  soundsAlike(a.map(writtenItem), b.map(writtenItem));

/** Los compases enteros que un ejercicio hace oír, tocar o escribir. */
function barsOf(exercise: LessonExercise): (readonly WrittenId[])[] {
  switch (exercise.mechanic) {
    case 'choice':
      if (exercise.stimulus?.kind === 'bar') return [exercise.stimulus.figures];
      return exercise.mutedOptions === true ? optionsOf(exercise) : [];
    case 'clip-choice':
      return [exercise.written!.figures];
    case 'tie':
      return [tiedFigures(exercise.figures, exercise.answer)];
    case 'fill-bar':
      return [exercise.example];
    case 'tap':
      return [exercise.pattern!.written];
    default:
      return [];
  }
}

describe('práctica del Módulo 6 (prolongaciones)', () => {
  it('dos lecciones y una mixta', () => {
    expect(hasPractice('prolongations')).toBe(true);
    expect(practiceSets('prolongations').map(({ id }) => id)).toEqual(SETS);
  });

  it('la lección del puntillo no usa ligaduras', () => {
    expect(JSON.stringify(all('lesson1'))).not.toMatch(/~|ligad/);
  });

  it('nunca una síncopa: lo que empieza entre dos pulsos termina antes del siguiente', () => {
    const bars = everything.flatMap(barsOf);
    expect(bars.length).toBeGreaterThan(0);
    for (const { start, units: length } of bars.flatMap(soundsOf)) {
      if (start % 4 !== 0) expect((start % 4) + length).toBeLessThanOrEqual(4);
    }
  });

  it('ni saltillos ni semicorcheas: tienen su módulo', () => {
    for (const bar of everything.flatMap(barsOf)) {
      expect(bar.join()).not.toMatch(/sixteenth|eighth\./);
    }
  });

  it('ninguna ligadura queda sin nota a la que unirse', () => {
    const written = everything.flatMap((exercise) => [
      ...barsOf(exercise),
      ...(exercise.mechanic === 'choice'
        ? exercise.options.flatMap(({ notation }) =>
            notation === undefined ? [] : [notationFigures(notation)],
          )
        : []),
    ]);
    for (const line of written) {
      const items = line.map(writtenItem);
      line.forEach((id, index) => expect(isTied(items, index)).toBe(isTiedId(id)));
    }
  });

  it('cuántos pulsos: la respuesta es lo que dura lo escrito', () => {
    for (const exercise of choices('Si la negra')) {
      expect(exercise.answer).toBe(String(units(shownIn(exercise))));
    }
    const labels = choices('Si la negra').flatMap(({ options }) => options);
    expect(labels.find(({ id }) => id === '6')!.label).toBe('1 y medio');
    expect(labels.find(({ id }) => id === '12')!.label).toBe('3');
  });

  it('cuántas veces se toca: las ligadas cuentan como uno', () => {
    for (const exercise of choices('¿Cuántas veces')) {
      expect(exercise.answer).toBe(String(soundsOf(shownIn(exercise)).length));
    }
  });

  it('qué dura lo mismo: una opción, y solo una', () => {
    for (const exercise of choices('¿Qué dura exactamente')) {
      const same = optionsOf(exercise).filter((o) => units(o) === units(shownIn(exercise)));
      expect(same).toEqual([answerOf(exercise)]);
    }
  });

  it('¿en qué momento?: donde empieza la nota azul, y se ofrece el sitio de ignorar la prolongación', () => {
    for (const { stimulus, options, answer } of choices('¿En qué momento')) {
      if (stimulus?.kind !== 'bar') throw new Error();
      const [first, second] = stimulus.figures;
      const sounding = soundsOf(stimulus.figures);
      expect(Number(answer) * 2).toBe(sounding[1].start);
      expect(units(stimulus.figures.slice(0, stimulus.highlight[0]))).toBe(sounding[1].start);
      // Sin la marca de la primera, la siguiente entraría antes.
      const ignored = writtenUnits(first.replace(/[.~]/g, '') as WrittenId) / 2;
      expect(second).toBeDefined();
      expect(ignored).toBeLessThan(Number(answer));
      expect(options.map(({ id }) => id)).toContain(String(ignored));
      expect(new Set(options.map(({ label }) => label)).size).toBe(3);
    }
    const labels = choices('¿En qué momento').flatMap(({ options }) => options);
    expect(labels.find(({ id }) => id === '3')!.label).toBe('Entre el pulso 2 y el 3');
    expect(labels.find(({ id }) => id === '4')!.label).toBe('Justo en el pulso 3');
  });

  it('¿quién lo toca bien?: tres versiones de un compás entero, y solo una es la escrita', () => {
    for (const { written, options, answer } of ofMechanic('clip-choice')) {
      const { figures, meter } = written!;
      const versions = options.map(({ id }) => id.split('-') as WrittenId[]);
      expect(versions).toHaveLength(3);
      for (const version of versions) expect(units(version)).toBe(barUnitsOf(meter));
      expect(versions.filter((version) => alike(version, figures))).toEqual([[...figures]]);
      expect(answer).toBe(figures.join('-'));
    }
  });

  it('¿cuál suena?: de los tres compases, enteros, solo la respuesta suena como lo que se oye', () => {
    const answers = new Set<string>();
    for (const exercise of choices('¿Cuál de estos compases')) {
      if (exercise.stimulus?.kind !== 'clips') throw new Error();
      const { clip } = exercise.stimulus.clips[0];
      const meter = exercise.meter!;
      const matching = optionsOf(exercise).filter(
        (bar) => JSON.stringify(meterClip(meter, bar, { countIn: true })) === JSON.stringify(clip),
      );
      expect(matching).toEqual([answerOf(exercise)]);
      optionsOf(exercise).forEach((bar) => expect(units(bar)).toBe(barUnitsOf(meter)));
      answers.add(exercise.answer);
    }
    // Suena cualquiera de los tres, no siempre el prolongado.
    expect(answers.size).toBeGreaterThan(6);
  });

  it('en toda pregunta, opciones distintas entre sí y una sola es la respuesta', () => {
    for (const { options, answer } of ofMechanic('choice')) {
      expect(new Set(options.map(({ label }) => label)).size).toBe(options.length);
      expect(options.filter(({ id }) => id === answer)).toHaveLength(1);
    }
  });

  it('se toca primero sin la prolongación y enseguida el mismo compás con ella', () => {
    for (const seed of SEEDS) {
      for (const [set, starts] of [
        ['lesson1', [4, 8]],
        ['lesson2', [4, 7]],
      ] as const) {
        const lesson = ofMechanic('tap', generatePractice('prolongations', seed, set));
        for (const start of starts) {
          const plain = lesson.find(({ position }) => position === start)!;
          const long = lesson.find(({ position }) => position === start + 1)!;
          expect(plain.pattern!.meter).toEqual(long.pattern!.meter);
          expect(plain.pattern!.written.join()).not.toMatch(/[.~]/);
          expect(long.pattern!.written.join()).toMatch(/[.~]/);
          expect(plain.taps).toBe(long.taps + 2);
        }
      }
    }
  });

  it('solo con ligadura: ninguna figura, ni con puntillo, dura eso; las otras sí', () => {
    const alone = FIGURES.flatMap(({ id: figure }) => [
      itemUnits({ figure, dotted: false }),
      itemUnits({ figure, dotted: true }),
    ]);
    for (const exercise of choices('¿Cuál no se puede')) {
      const impossible = optionsOf(exercise).filter((option) => !alone.includes(units(option)));
      expect(impossible).toEqual([answerOf(exercise)]);
    }
  });

  it('suena igual: solo la respuesta, escrita de otra forma', () => {
    for (const exercise of choices('¿Cuál suena igual')) {
      const shown = shownIn(exercise);
      expect(optionsOf(exercise).filter((option) => alike(option, shown))).toEqual([
        answerOf(exercise),
      ]);
      expect(exercise.answer).not.toBe(shown.join('-'));
    }
  });

  it('ligar: llena su compás, nunca la última, y se califica sin importar el orden', () => {
    const exercises = ofMechanic('tie');
    for (const { figures, meter, answer } of exercises) {
      expect(units(figures)).toBe(barUnitsOf(meter));
      expect(answer).not.toContain(figures.length - 1);
    }
    const two = exercises.find(({ answer }) => answer.length === 2)!;
    const judge = (at: number[]) => isAnswerCorrect(two, { kind: 'tied', at });
    expect(judge([...two.answer].reverse())).toBe(true);
    expect(judge([two.answer[0]])).toBe(false);
    expect(judge([1, ...two.answer])).toBe(false);
  });

  it('la variante de un fallo conserva posición y mecánica', () => {
    for (const set of SETS) {
      for (const failed of generatePractice('prolongations', 5, set)) {
        const variant = generateVariant('prolongations', set, failed, 1005);
        expect(variant.position).toBe(failed.position);
        expect(variant.mechanic).toBe(failed.mechanic);
      }
    }
  });
});

describe('escribir lo que se oye', () => {
  const base = ofMechanic('fill-bar', all('mixed'))[0];
  const judge = (exercise: FillBarExercise, ...written: WrittenId[]) =>
    judgeFilledBar(exercise, written);

  it('dictado: con puntillo o con ligadura suena igual y vale igual', () => {
    const dictation: FillBarExercise = {
      ...base,
      capacity: 16,
      tools: ['dot', 'tie'],
      rule: { kind: 'dictation', figures: ['quarter.', 'eighth', 'half'] },
    };
    expect(judge(dictation, 'quarter.', 'eighth', 'half')).toBe(true);
    expect(judge(dictation, 'quarter~', 'eighth', 'eighth', 'half')).toBe(true);
    expect(judge(dictation, 'quarter', 'eighth', 'eighth', 'half')).toBe(false);
    // Solo vale lo que dan las herramientas.
    expect(judge({ ...dictation, tools: ['tie'] }, 'quarter.', 'eighth', 'half')).toBe(false);
  });
});

describe('tocar y dejar que dure', () => {
  const START = 1000;
  const cases = [
    ...new Map(
      ofMechanic('tap').map(({ bpm, taps, pattern }) => [
        `${meterLabel(pattern!.meter)} ${pattern!.written.join(' ')} a ${bpm}`,
        {
          bpm: bpm * patternSlots(pattern!),
          slots: patternSlots(pattern!),
          taps,
          sounding: patternSounds(pattern!),
          pattern: pattern!,
        },
      ]),
    ),
  ];
  type Case = (typeof cases)[number][1];
  /** `at` en sitios del compás (medios pulsos si hay corcheas). */
  const judge = ({ bpm, slots, sounding }: Case, at: number[], latency = 0) =>
    judgeTapsOnPulse(
      START,
      bpm,
      at.map((slot) => START + slot * beatIntervalMs(bpm) + latency),
      sounding,
      { everyNote: slots > 1 },
    ).passed;
  const repeat = ({ sounding, taps }: Case, slotsPlayed: readonly boolean[], from = 0) =>
    Array.from({ length: 100 }, (_, slot) => slot)
      .filter((slot) => slotsPlayed[slot % sounding.length])
      .slice(from, from + taps);

  it.each(cases)('%s: llena su compás, dos vueltas, y cabe en la fila', (_, exercise) => {
    const { pattern, sounding, slots, taps } = exercise;
    expect(sounding).toHaveLength(pattern.meter.beats * slots);
    expect(taps).toBe(2 * soundsOf(pattern.written).length);
    expect(sounding.filter(Boolean)).toHaveLength(taps / 2);
    expect(taps).toBeLessThanOrEqual(8);
  });

  it.each(cases)('%s: bien tocado vale, empiece donde empiece y aun con retraso', (_, exercise) => {
    for (const from of [0, 1, 2, 5]) {
      for (const latency of [0, 120, TAP_RULES.latency.maxMs]) {
        expect(judge(exercise, repeat(exercise, exercise.sounding, from), latency)).toBe(true);
      }
    }
  });

  const long = cases.filter(([, { pattern }]) => /[.~]/.test(pattern.written.join()));

  it.each(long)('%s: volver a tocar lo que se prolonga no vale', (_, exercise) => {
    const { pattern, sounding, slots } = exercise;
    const again = [...sounding];
    pattern.written.map(writtenItem).forEach(({ tied }, index, items) => {
      const end = units(pattern.written.slice(0, index + 1)) / (4 / slots);
      if (tied) again[end] = true;
      if (items[index].dotted) again[end - 1] = true;
    });
    expect(again).not.toEqual(sounding);
    for (const from of [0, 1, 2])
      expect(judge(exercise, repeat(exercise, again, from))).toBe(false);
  });

  it.each(long)('%s: que la siguiente entre antes de tiempo no vale', (_, exercise) => {
    // Justo después de la prolongada se entra un sitio antes, en cada vuelta.
    const starts = soundsOf(exercise.pattern.written);
    const at = starts.findIndex(({ units: length }) => length === 6 || length >= 10);
    if (at < 0 || at === starts.length - 1) return;
    const early = [...exercise.sounding];
    const next = starts[at + 1].start / (4 / exercise.slots);
    early[next] = false;
    early[next - 1] = true;
    expect(judge(exercise, repeat(exercise, early))).toBe(false);
  });
});
