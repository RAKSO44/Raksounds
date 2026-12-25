import {
  barUnitsOf,
  beatStrength,
  FigureId,
  Meter,
  meterLabel,
  METERS,
  strengthInBar,
  WrittenId,
  writtenUnits,
} from '../../rhythm';
import { Clip, clipDurationMs } from '../clip';
import {
  ChoiceExercise,
  isAnswerCorrect,
  LessonExercise,
  notationFigures,
  PlaceBarsExercise,
  placeBarsStarts,
} from '../exercise';
import { exerciseClip } from '../figureTheory';
import { evenPulseClip, meterClip } from '../meterTheory';
import { MAX_PLACE_ITEMS } from '../module4Practice';
import { generatePractice, generateVariant, hasPractice } from '../practice';
import { practiceSets } from '../practiceSets';
import { judgeTapsOnPulse } from '../tapSync';
import { beatIntervalMs } from '../tempo';

const SEEDS = Array.from({ length: 200 }, (_, i) => i * 7919 + 1);
const SETS = [
  ['meter', 'lesson1'],
  ['meter', 'lesson2'],
  ['meter', 'mixed'],
  ['sixEight', 'lesson1'],
  ['sixEight', 'mixed'],
] as const;
type SetRef = (typeof SETS)[number];
const all = ([id, set]: SetRef) => SEEDS.flatMap((seed) => generatePractice(id, seed, set));
const everything = SETS.flatMap(all);
const [THREE_FOUR, FOUR_FOUR, SIX_EIGHT] = METERS;

const units = (written: readonly WrittenId[]) =>
  written.reduce((sum, id) => sum + writtenUnits(id), 0);
const meterOf = (label: string): Meter => METERS.find((meter) => meterLabel(meter) === label)!;

function choices(matches: (prompt: string) => boolean): ChoiceExercise[] {
  const found = everything.filter((exercise) => matches(exercise.prompt));
  expect(found.length).toBeGreaterThan(0);
  return found.map((exercise) => {
    if (exercise.mechanic !== 'choice') throw new Error(exercise.prompt);
    return exercise;
  });
}
const ofMechanic = <M extends LessonExercise['mechanic']>(mechanic: M) =>
  everything.filter(
    (exercise): exercise is Extract<LessonExercise, { mechanic: M }> =>
      exercise.mechanic === mechanic,
  );
const beatsOfClip = (clip: Clip) => (clip.kind === 'rhythm' ? clip.beatsPerBar : undefined);

describe('práctica de los compases (Módulo 4 y el del 6/8)', () => {
  it('dos lecciones y una mixta; el 6/8, una lección y su mixta', () => {
    for (const id of ['meter', 'sixEight'] as const) {
      expect(hasPractice(id)).toBe(true);
      expect(practiceSets(id).map((set) => set.id)).toEqual(
        SETS.filter(([module]) => module === id).map(([, set]) => set),
      );
    }
  });

  it('lo nuevo entra de a poco: la lección 1 no escribe ningún indicador y el Módulo 4 no usa el 6/8', () => {
    // Lo que se lee, sin los datos internos (id, clips).
    const readable = (exercise: LessonExercise) =>
      [
        exercise.prompt,
        exercise.explanation,
        ...('options' in exercise ? exercise.options.map((option) => option.label) : []),
      ].join(' ');
    for (const exercise of all(['meter', 'lesson1'])) {
      expect(readable(exercise)).not.toMatch(/\d\/\d/);
      if (exercise.mechanic === 'place-bars') expect(exercise.showSignature).toBe(false);
    }
    for (const exercise of SETS.filter(([id]) => id === 'meter').flatMap(all)) {
      expect(JSON.stringify(exercise)).not.toContain('6/8');
      if ('meter' in exercise) expect(exercise.meter).not.toEqual(SIX_EIGHT);
      if (exercise.mechanic === 'tap') expect(exercise.accents?.meter).not.toEqual(SIX_EIGHT);
    }
  });

  it('nunca se elige entre 3/4 y 6/8 mirando figuras: escritas pueden ser iguales', () => {
    for (const exercise of choices((prompt) => prompt.startsWith('¿Qué indicador'))) {
      expect(exercise.options.map((option) => option.id)).not.toContain('6/8');
      if (exercise.stimulus?.kind !== 'score') throw new Error();
      const { meter, bars, figures } = exercise.stimulus;
      expect(exercise.answer).toBe(meterLabel(meter));
      expect(units(figures)).toBe(bars * barUnitsOf(meter));
    }
  });

  it('"¿cuál llena justo?": solo la respuesta suma el compás; falta en una y sobra en otra', () => {
    for (const exercise of choices((prompt) => prompt.startsWith('¿Cuál de estos llena'))) {
      const capacity = barUnitsOf(exercise.meter!);
      const totals = exercise.options.map((option) => units(notationFigures(option.notation!)));
      expect(totals.filter((total) => total === capacity)).toHaveLength(1);
      expect(Math.min(...totals)).toBeLessThan(capacity);
      expect(Math.max(...totals)).toBeGreaterThan(capacity);
      expect(units(exercise.answer.split('-') as FigureId[])).toBe(capacity);
    }
  });

  it('de oído: los acentos que suenan son los de la respuesta', () => {
    for (const exercise of choices((prompt) => /^Escucha(:| y elige)/.test(prompt))) {
      if (exercise.stimulus?.kind !== 'clips') throw new Error();
      const beats = exercise.answer.includes('/')
        ? meterOf(exercise.answer).beats
        : Number(exercise.answer);
      const { clip } = exercise.stimulus.clips[0];
      expect(beatsOfClip(clip)).toBe(beats);
      // Solo pulsos: un ritmo encima taparía los acentos.
      expect(clip).toMatchObject({ kind: 'rhythm', notes: [] });
    }
    for (const exercise of ofMechanic('clip-choice')) {
      for (const option of exercise.options) {
        expect(beatsOfClip(option.clip)).toBe(meterOf(option.id).beats);
      }
    }
  });

  it('la cuenta que falta es la de ese pulso', () => {
    for (const exercise of choices((prompt) => prompt.startsWith('¿Qué número falta'))) {
      if (exercise.stimulus?.kind !== 'pulses') throw new Error();
      const { hiddenBeat, meter } = exercise.stimulus;
      expect(exercise.answer).toBe(String((hiddenBeat! % meter.beats) + 1));
      expect(exercise.options).toHaveLength(3);
    }
  });

  it('cuántos pulsos dura una figura depende del compás', () => {
    const seen = new Set(
      choices((prompt) => prompt.includes('cuántos pulsos dura')).map(
        ({ prompt, answer }) => `${prompt} ${answer}`,
      ),
    );
    expect(seen).toContain('En 6/8, ¿cuántos pulsos dura la negra? 2');
    expect(seen).toContain('En 4/4, ¿cuántos pulsos dura la negra? 1');
  });

  it('poner barras: caben en el dedo y cada compás dura lo suyo', () => {
    for (const exercise of ofMechanic('place-bars')) {
      expect(placeBarsStarts(exercise).length).toBeLessThanOrEqual(MAX_PLACE_ITEMS);
      const bar = barUnitsOf(exercise.meter);
      expect(exercise.answer).toEqual(
        Array.from({ length: exercise.bars - 1 }, (_, i) => (i + 1) * bar),
      );
      if (exercise.figures !== null) expect(units(exercise.figures)).toBe(exercise.bars * bar);
    }
  });

  it('poner barras: ni de más ni de menos, en cualquier orden', () => {
    const exercise = ofMechanic('place-bars').find(
      (candidate: PlaceBarsExercise) => candidate.answer.length === 2,
    )!;
    const [a, b] = exercise.answer;
    const judge = (at: number[]) => isAnswerCorrect(exercise, { kind: 'bar-lines', at });
    expect(judge([b, a])).toBe(true);
    expect(judge([a])).toBe(false);
    expect(judge([a, b, b + 4])).toBe(false);
  });

  it('llenar: la barra dura el compás escrito', () => {
    for (const exercise of ofMechanic('fill-bar')) {
      expect(exercise.capacity).toBe(barUnitsOf(exercise.meter!));
      expect(exercise.prompt).toContain(meterLabel(exercise.meter!));
      // Solo un dictado trae algo puesto: su primera figura.
      expect(exercise.given).toHaveLength(exercise.rule.kind === 'dictation' ? 1 : 0);
      const written = [...exercise.palette, ...exercise.example];
      expect(written).not.toContain('sixteenth');
      if (exercise.meter!.beats === 6) expect(written).not.toContain('half');
    }
  });

  it('la variante de un fallo conserva posición y mecánica', () => {
    for (const [id, set] of SETS) {
      for (const failed of generatePractice(id, 5, set)) {
        const variant = generateVariant(id, set, failed, 1005);
        expect(variant.position).toBe(failed.position);
        expect(variant.mechanic).toBe(failed.mechanic);
      }
    }
  });
});

describe('marcar el pulso fuerte', () => {
  const START = 1000;
  /** Toques en cada pulso que toca, corridos `shift` pulsos y con `latency` ms de retraso. */
  function judge(bpm: number, every: number, shift: number, latency: number) {
    const beat = beatIntervalMs(bpm);
    const taps = [1, 2, 3, 4].map((n) => START + (n * every + shift) * beat + latency);
    return judgeTapsOnPulse(START, bpm / every, taps).passed;
  }
  const cases = [
    ...new Map(
      ofMechanic('tap').map(({ bpm, accents }) => [
        `${bpm}-${accents!.meter.beats}`,
        { bpm, every: accents!.every, beats: accents!.meter.beats },
      ]),
    ).values(),
  ];

  it.each(cases)('$bpm BPM en $beats: acierta en su pulso, también con latencia', (tap) => {
    for (const latency of [0, 80, 220]) expect(judge(tap.bpm, tap.every, 0, latency)).toBe(true);
  });

  it.each(cases)('$bpm BPM en $beats: tocar siempre otro pulso no pasa', (tap) => {
    for (let shift = 1; shift < tap.every; shift += 1) {
      expect(judge(tap.bpm, tap.every, shift, 0)).toBe(false);
    }
  });

  it('se toca justo en los pulsos acentuados', () => {
    for (const { accents } of ofMechanic('tap')) {
      const { meter, every } = accents!;
      for (let beat = 0; beat < 2 * meter.beats; beat += 1) {
        const strength = beatStrength(meter, beat);
        if (beat % every === 0) expect(strength).not.toBe('weak');
        else expect(strength).not.toBe('strong');
      }
    }
  });
});

describe('cómo suena un compás', () => {
  it('en 4/4 suena igual que en el Módulo 3', () => {
    expect(meterClip(FOUR_FOUR, ['half', 'quarter', 'quarter'])).toEqual(
      exerciseClip(['half', 'quarter', 'quarter']),
    );
  });

  it('la negra dura lo mismo en 6/8, pero ahí ocupa dos pulsos', () => {
    const inThree = meterClip(THREE_FOUR, ['quarter']);
    const inSix = meterClip(SIX_EIGHT, ['quarter']);
    if (inThree.kind !== 'rhythm' || inSix.kind !== 'rhythm') throw new Error();
    expect(inSix.notes[0].durationMs).toBeCloseTo(inThree.notes[0].durationMs);
    expect(inThree.pulseOnsetsMs).toHaveLength(1);
    expect(inSix.pulseOnsetsMs).toHaveLength(2);
  });

  it('solo pulsos: a la misma velocidad en cualquier compás', () => {
    for (const meter of METERS) {
      const clip = evenPulseClip(meter, 3, 120);
      if (clip.kind !== 'rhythm') throw new Error();
      expect(clip.pulseOnsetsMs![1]).toBeCloseTo(500);
      expect(clipDurationMs(clip)).toBeCloseTo(3 * meter.beats * 500);
    }
    expect(strengthInBar(6, 3)).toBe('semiStrong');
  });
});
