import {
  figureById,
  figureDurationMs,
  FigureId,
  FIGURES,
  WrittenId,
  writtenUnits,
} from '../../rhythm';
import { clipEventTimes, Clip } from '../clip';
import {
  FillBarExercise,
  isAnswerCorrect,
  judgeFilledBar,
  LessonExercise,
  notationFigures,
  patternSounds,
  placeBarsStarts,
  stimulusClips,
} from '../exercise';
import { FIGURE_DEMO_BPM } from '../figureTheory';
import { TAPS_PER_EXERCISE } from '../pulsePractice';
import {
  generatePractice,
  generateVariant,
  hasPractice,
  practiceIntro,
  practiceLength,
} from '../practice';
import { PracticeSetId } from '../practiceSets';
import { isRegular } from '../tempo';

const SEEDS = Array.from({ length: 200 }, (_, i) => i * 7919 + 1);

/** Banco de muestras del piano: C4–C6. */
const MIN_MIDI = 60;
const MAX_MIDI = 84;

function clipsOf(exercise: LessonExercise): Clip[] {
  const options =
    exercise.mechanic === 'clip-choice' || exercise.mechanic === 'pick'
      ? exercise.options.map((o) => o.clip)
      : [];
  return [...stimulusClips(exercise), ...options];
}

/** Toda altura suelta que un ejercicio hace sonar al tocar algo. */
function midisOf(exercise: LessonExercise): number[] {
  const own: number[] = [];
  if (exercise.mechanic === 'choice' || exercise.mechanic === 'sequence') {
    const items = exercise.mechanic === 'choice' ? exercise.options : exercise.tiles;
    items.forEach((item) => item.midi !== undefined && own.push(item.midi));
  }
  if (exercise.mechanic === 'choice' && exercise.stimulus !== null) {
    const stimulus = exercise.stimulus;
    if (stimulus.kind === 'steps') own.push(...stimulus.midis);
    if (stimulus.kind === 'row') own.push(...stimulus.cells.map((cell) => cell.midi));
  }
  return own;
}

/** Invariantes comunes a cualquier práctica: lo que hace válido un ejercicio. */
function expectValid(exercise: LessonExercise) {
  switch (exercise.mechanic) {
    case 'choice':
    case 'clip-choice':
    case 'tempo-choice': {
      const ids = exercise.options.map((o) => o.id);
      expect(new Set(ids).size).toBe(ids.length);
      const labels = exercise.options.map((o) => o.label);
      expect(new Set(labels).size).toBe(labels.length);
      expect(ids).toContain(exercise.answer);
      expect(ids.length).toBeGreaterThanOrEqual(2);
      break;
    }
    case 'sequence': {
      const ids = exercise.tiles.map((t) => t.id);
      expect([...ids].sort()).toEqual([...exercise.answer].sort());
      // Barajadas: nunca vienen ya resueltas.
      expect(ids).not.toEqual(exercise.answer);
      break;
    }
    case 'tap':
      expect(exercise.taps).toBe(
        exercise.pattern === undefined
          ? TAPS_PER_EXERCISE
          : 2 * patternSounds(exercise.pattern).filter(Boolean).length,
      );
      break;
    case 'pick': {
      const ids = exercise.options.map((o) => o.id);
      expect(new Set(ids).size).toBe(ids.length);
      expect(exercise.answer.every((id) => ids.includes(id))).toBe(true);
      expect(exercise.answer.length).toBeLessThan(ids.length);
      break;
    }
    case 'fill-bar':
      // La forma de ejemplo es correcta, y la barra no viene ya llena.
      expect(judgeFilledBar(exercise, exercise.example)).toBe(true);
      expect(isAnswerCorrect(exercise, { kind: 'bar', figures: exercise.example })).toBe(true);
      expect(judgeFilledBar(exercise, exercise.given)).toBe(false);
      break;
    case 'place-bars': {
      expect(exercise.answer.length).toBeGreaterThan(0);
      // Toda barra cae justo donde empieza algo: siempre hay un sitio donde ponerla.
      const starts = placeBarsStarts(exercise);
      expect(exercise.answer.every((at) => starts.includes(at))).toBe(true);
      expect(isAnswerCorrect(exercise, { kind: 'bar-lines', at: exercise.answer })).toBe(true);
      break;
    }
    case 'silence':
      expect(exercise.answer.length).toBeGreaterThan(0);
      expect(exercise.answer.length).toBeLessThan(exercise.figures.length);
      expect(isAnswerCorrect(exercise, { kind: 'silenced', at: exercise.answer })).toBe(true);
      expect(isAnswerCorrect(exercise, { kind: 'silenced', at: [] })).toBe(false);
      break;
    case 'tie':
      expect(exercise.answer.length).toBeGreaterThan(0);
      expect(isAnswerCorrect(exercise, { kind: 'tied', at: exercise.answer })).toBe(true);
      expect(isAnswerCorrect(exercise, { kind: 'tied', at: [] })).toBe(false);
      break;
  }
  expect(exercise.explanation.length).toBeGreaterThan(0);
  for (const midi of midisOf(exercise)) {
    expect(midi).toBeGreaterThanOrEqual(MIN_MIDI);
    expect(midi).toBeLessThanOrEqual(MAX_MIDI);
  }
  for (const clip of clipsOf(exercise)) {
    if (clip.kind === 'notes') {
      for (const note of clip.notes) {
        expect(note.midi).toBeGreaterThanOrEqual(MIN_MIDI);
        expect(note.midi).toBeLessThanOrEqual(MAX_MIDI);
      }
    }
    const times = clipEventTimes(clip);
    expect(times.every((t, i) => i === 0 || t > times[i - 1])).toBe(true);
  }
}

describe.each([
  ['notes', null, 15],
  ['pulse', null, 11],
  ['figures', 'lesson1', 12],
  ['figures', 'lesson2', 12],
  ['figures', 'lesson3', 14],
  ['figures', 'mixed', 14],
  ['meter', 'lesson1', 12],
  ['meter', 'lesson2', 12],
  ['meter', 'mixed', 12],
  ['rests', 'lesson1', 12],
  ['rests', 'lesson2', 12],
  ['rests', 'mixed', 14],
  ['prolongations', 'lesson1', 12],
  ['prolongations', 'lesson2', 12],
  ['prolongations', 'mixed', 10],
  ['sixEight', 'lesson1', 12],
  ['sixEight', 'mixed', 14],
] as const)('práctica del módulo %s (%s)', (id, set, length) => {
  it(`genera ${length} ejercicios en las posiciones 1–${length}`, () => {
    const exercises = generatePractice(id, 42, set);
    expect(practiceLength(id, set)).toBe(length);
    expect(exercises.map((e) => e.position)).toEqual(Array.from({ length }, (_, i) => i + 1));
  });

  it('la misma semilla da el mismo intento y otra semilla lo varía', () => {
    expect(generatePractice(id, 7, set)).toEqual(generatePractice(id, 7, set));
    const variants = new Set(SEEDS.map((seed) => JSON.stringify(generatePractice(id, seed, set))));
    expect(variants.size).toBeGreaterThan(1);
  });

  it('todos los ejercicios son válidos con cualquier semilla', () => {
    for (const seed of SEEDS) {
      generatePractice(id, seed, set)?.forEach(expectValid);
    }
  });

  it('cada posición mantiene su mecánica en todos los intentos', () => {
    const reference = generatePractice(id, 1, set)?.map((e) => e.mechanic);
    for (const seed of SEEDS) {
      expect(generatePractice(id, seed, set)?.map((e) => e.mechanic)).toEqual(reference);
    }
  });
});

describe('práctica del Módulo 1 (notas)', () => {
  const at = (seed: number, position: number) => generatePractice('notes', seed)![position - 1];

  it('después de SI y antes de DO, siempre DO y SI', () => {
    for (const seed of SEEDS) {
      expect(at(seed, 7)).toMatchObject({ answer: 'DO' });
      expect(at(seed, 8)).toMatchObject({ answer: 'SI' });
      expect(at(seed, 10)).toMatchObject({ answer: 'DO' });
    }
  });

  it('la secuencia que cruza SI→DO tiene el hueco donde va DO', () => {
    for (const seed of SEEDS) {
      const exercise = at(seed, 10);
      if (exercise.mechanic !== 'choice' || exercise.stimulus?.kind !== 'row') throw new Error();
      const cells = exercise.stimulus.cells;
      const gap = cells.findIndex((cell) => cell.label === null);
      if (gap > 0) expect(cells[gap - 1].label).toBe('SI');
      if (gap < cells.length - 1) expect(cells[gap + 1].label).toBe('RE');
      // Tras SI el DO suena más agudo, no siete notas más abajo.
      const midis = cells.map((cell) => cell.midi);
      expect(midis.every((midi, i) => i === 0 || midi > midis[i - 1])).toBe(true);
    }
  });

  it('las notas de las filas, la escala y las fichas suenan en su orden', () => {
    for (const seed of SEEDS) {
      for (const exercise of generatePractice('notes', seed)) {
        if (exercise.mechanic === 'sequence') {
          const byId = new Map(exercise.tiles.map((tile) => [tile.id, tile.midi!]));
          const ordered = exercise.answer.map((id) => byId.get(id)!);
          const up = exercise.position !== 9;
          expect(
            ordered.every((m, i) => i === 0 || (up ? m > ordered[i - 1] : m < ordered[i - 1])),
          ).toBe(true);
        }
        if (exercise.mechanic === 'choice' && exercise.stimulus?.kind === 'row') {
          const midis = exercise.stimulus.cells.map((cell) => cell.midi);
          expect(midis.every((m, i) => i === 0 || m > midis[i - 1])).toBe(true);
        }
      }
    }
  });

  it('las preguntas de "después de" no dan la vuelta al ciclo antes de enseñarlo', () => {
    for (const seed of SEEDS) {
      const exercise = at(seed, 4);
      expect(exercise).toMatchObject({ mechanic: 'choice' });
      if (exercise.mechanic === 'choice') expect(exercise.answer).not.toBe('DO');
    }
  });

  it('comparar DO grave y agudo: el agudo está una octava exacta por encima', () => {
    for (const seed of SEEDS) {
      const exercise = at(seed, 11);
      if (exercise.mechanic !== 'clip-choice') throw new Error();
      const midi = (id: string) => {
        const clip = exercise.options.find((o) => o.id === id)!.clip;
        return clip.kind === 'notes' ? clip.notes[0].midi : NaN;
      };
      expect(midi('high') - midi('low')).toBe(12);
      expect(midi('low') % 12).toBe(0);
    }
  });

  it('"¿mismo nombre?" responde "same" solo cuando las dos notas están a una octava', () => {
    for (const seed of SEEDS) {
      const exercise = at(seed, 13);
      const clips = stimulusClips(exercise);
      if (exercise.mechanic !== 'choice') throw new Error();
      // Dos botones, una nota cada uno: se pueden tocar por separado o a la vez.
      expect(clips).toHaveLength(2);
      const [a, b] = clips.map((clip) => (clip.kind === 'notes' ? clip.notes[0].midi : NaN));
      expect(exercise.answer).toBe((b - a) % 12 === 0 ? 'same' : 'different');
    }
  });

  it('en el 15 hay que marcar justo las dos notas que están a una octava', () => {
    for (const seed of SEEDS) {
      const exercise = at(seed, 15);
      if (exercise.mechanic !== 'pick') throw new Error();
      expect(exercise.options).toHaveLength(3);
      const midi = (id: string) => {
        const clip = exercise.options.find((o) => o.id === id)!.clip;
        return clip.kind === 'notes' ? clip.notes[0].midi : NaN;
      };
      const [x, y] = exercise.answer;
      expect(Math.abs(midi(x) - midi(y))).toBe(12);
      const odd = exercise.options.find((o) => !exercise.answer.includes(o.id))!;
      expect((midi(odd.id) - midi(x)) % 12).not.toBe(0);
    }
  });
});

describe('práctica del Módulo 2 (pulso)', () => {
  const at = (seed: number, position: number) => generatePractice('pulse', seed)![position - 1];

  it('regular/irregular: la respuesta coincide con el pulso que suena', () => {
    for (const seed of SEEDS) {
      const exercise = at(seed, 1);
      const [clip] = stimulusClips(exercise);
      if (exercise.mechanic !== 'choice' || clip.kind !== 'pulse') throw new Error();
      expect(exercise.answer).toBe(isRegular(clip.onsetsMs) ? 'regular' : 'irregular');
    }
  });

  it('BPM más alto / más bajo: la respuesta es el extremo pedido y están bien separados', () => {
    for (const seed of SEEDS) {
      const higher = at(seed, 3);
      const lower = at(seed, 4);
      if (higher.mechanic !== 'tempo-choice' || lower.mechanic !== 'tempo-choice') {
        throw new Error();
      }
      const high = higher.options.map((o) => o.bpm);
      const low = lower.options.map((o) => o.bpm);
      expect(Number(higher.answer)).toBe(Math.max(...high));
      expect(Number(lower.answer)).toBe(Math.min(...low));
      expect(Math.max(...high) - Math.min(...high)).toBeGreaterThanOrEqual(45);
      expect(Math.max(...low) - Math.min(...low)).toBeGreaterThanOrEqual(45);
      expect(higher.prompt).toBe('¿Cuál tiene el BPM más alto?');
      expect(lower.prompt).toBe('¿Cuál tiene el BPM más bajo?');
    }
  });

  it('cada tipo de comparación sale una sola vez (no se repite)', () => {
    const prompts = generatePractice('pulse', 5).map((e) => e.prompt);
    expect(prompts.filter((p) => p.includes('más alto'))).toHaveLength(1);
    expect(prompts.filter((p) => p.includes('más bajo'))).toHaveLength(1);
  });

  it('"¿Cuál va a 120 BPM?" tiene la respuesta entre sus opciones', () => {
    const exercise = at(3, 9);
    if (exercise.mechanic !== 'tempo-choice') throw new Error();
    expect(exercise.answer).toBe('120');
    expect(exercise.options.map((o) => o.bpm).sort((a, b) => a - b)).toEqual([60, 90, 120]);
  });

  it('el cambio de tempo varía sus números y su sentido, y la respuesta lo sigue', () => {
    const seen = new Set<string>();
    const answers = new Set<string>();
    for (const seed of SEEDS) {
      const exercise = at(seed, 6);
      if (exercise.mechanic !== 'choice') throw new Error();
      const [before, after] = (exercise.prompt.match(/\d+/g) ?? []).map(Number);
      expect(before).not.toBe(after);
      expect(exercise.answer).toBe(after > before ? 'faster' : 'slower');
      seen.add(`${before}-${after}`);
      answers.add(exercise.answer);
    }
    expect(seen.size).toBeGreaterThan(10);
    expect(answers).toEqual(new Set(['faster', 'slower']));
  });

  it('¿mismo BPM?: dos metrónomos, iguales o separados al menos 20 BPM', () => {
    for (const seed of SEEDS) {
      const exercise = at(seed, 10);
      if (exercise.mechanic !== 'choice' || exercise.stimulus?.kind !== 'metronomes') {
        throw new Error();
      }
      const [a, b] = exercise.stimulus.bpms;
      if (exercise.answer === 'same') expect(a).toBe(b);
      else expect(Math.abs(a - b)).toBeGreaterThanOrEqual(20);
    }
  });

  it('ordenar tempos: la respuesta va de menor a mayor BPM', () => {
    for (const seed of SEEDS) {
      const exercise = at(seed, 11);
      if (exercise.mechanic !== 'sequence') throw new Error();
      const bpms = exercise.answer.map(Number);
      expect(bpms).toEqual([...bpms].sort((a, b) => a - b));
    }
  });

  it('tocar con el pulso: dos veces, la segunda más rápida', () => {
    const slow = at(1, 2);
    const fast = at(1, 5);
    if (slow.mechanic !== 'tap' || fast.mechanic !== 'tap') throw new Error();
    expect(fast.bpm).toBeGreaterThan(slow.bpm);
  });
});

const unitsOf = (id: string) => figureById(id as FigureId).units;
const sum = (ids: readonly WrittenId[]) => ids.reduce((total, id) => total + writtenUnits(id), 0);
/** Lo que dura una semicorchea al tempo del módulo, en ms. */
const SIXTEENTH_MS = figureDurationMs(figureById('sixteenth'), FIGURE_DEMO_BPM);

describe('introducción de la práctica', () => {
  it('la lleva el Módulo 3: la negra vale un pulso', () => {
    expect(practiceIntro('notes')).toBeNull();
    expect(practiceIntro('pulse')).toBeNull();
    expect(practiceIntro('figures')).toEqual([
      'Para todos los ejercicios, asumiremos que una negra ',
      { figure: 'quarter' },
      ' siempre vale un pulso.',
    ]);
  });

  it('en los compases, solo la lección del 6/8: ahí el pulso es la corchea', () => {
    expect(practiceIntro('meter', 'lesson1')).toBeNull();
    expect(practiceIntro('meter', 'lesson2')).toBeNull();
    expect(practiceIntro('meter', 'mixed')).toBeNull();
    expect(practiceIntro('sixEight', 'lesson1')).toContainEqual({ figure: 'eighth' });
  });
});

const SETS = ['lesson1', 'lesson2', 'lesson3', 'mixed'] as const;
/** Las figuras que ya se conocen al llegar a la posición `position` de cada lección. */
function known(set: PracticeSetId, position: number): FigureId[] {
  const count = set === 'lesson1' ? (position < 5 ? 2 : 3) : set === 'lesson2' ? 4 : 5;
  return FIGURES.slice(0, count).map((figure) => figure.id);
}

/** Toda figura que un ejercicio muestra o hace sonar. */
function figuresIn(exercise: LessonExercise): WrittenId[] {
  if (exercise.mechanic === 'fill-bar') {
    return [...exercise.palette, ...exercise.given, ...exercise.example];
  }
  const found: WrittenId[] = (exercise.promptParts ?? []).flatMap((part) =>
    typeof part === 'string' ? [] : [part.figure],
  );
  const items =
    exercise.mechanic === 'choice'
      ? exercise.options
      : exercise.mechanic === 'sequence'
        ? exercise.tiles
        : [];
  for (const item of items) {
    if (item.notation !== undefined) found.push(...notationFigures(item.notation));
    const named = FIGURES.find((figure) => figure.id === item.id);
    if (named !== undefined) found.push(named.id);
  }
  if (exercise.mechanic === 'choice' && exercise.stimulus !== null) {
    const { stimulus } = exercise;
    if (stimulus.kind === 'notation') found.push(...notationFigures(stimulus.notation));
    if (stimulus.kind === 'reference') found.push(stimulus.known, stimulus.hidden);
  }
  return found;
}

describe('práctica del Módulo 3 (figuras)', () => {
  /** Cada ejercicio de una lección, con todas las semillas. */
  const all = (set: PracticeSetId) =>
    SEEDS.flatMap((seed) => generatePractice('figures', seed, set));
  const everything = SETS.flatMap(all);
  const at = (set: PracticeSetId, position: number) =>
    all(set).filter((exercise) => exercise.position === position);
  const choices = (matches: (prompt: string) => boolean) => {
    const found = everything.filter((exercise) => matches(exercise.prompt));
    expect(found.length).toBeGreaterThan(0);
    return found.map((exercise) => {
      if (exercise.mechanic !== 'choice') throw new Error(exercise.prompt);
      return exercise;
    });
  };
  const fills = (kind: FillBarExercise['rule']['kind']) =>
    everything.filter(
      (exercise): exercise is FillBarExercise =>
        exercise.mechanic === 'fill-bar' && exercise.rule.kind === kind,
    );

  it('los módulos 1 a 3 ya tienen práctica', () => {
    expect(hasPractice('notes')).toBe(true);
    expect(hasPractice('pulse')).toBe(true);
    expect(hasPractice('figures')).toBe(true);
  });

  it.each(SETS)('%s nunca muestra una figura que aún no entró', (set) => {
    for (const exercise of all(set)) {
      const allowed: readonly WrittenId[] = known(set, exercise.position);
      const outside = figuresIn(exercise).filter((id) => !allowed.includes(id));
      expect({ position: exercise.position, outside }).toEqual({
        position: exercise.position,
        outside: [],
      });
    }
  });

  it('cada lección empieza presentando su figura nueva', () => {
    for (const [set, position, figure] of [
      ['lesson1', 5, 'quarter'],
      ['lesson2', 1, 'eighth'],
      ['lesson3', 1, 'sixteenth'],
    ] as const) {
      for (const exercise of at(set, position)) expect(exercise).toMatchObject({ answer: figure });
    }
  });

  it('lección 1: el 2 pregunta por la que no salió en el 1, y el dictado no repite el ritmo del 11', () => {
    for (const seed of SEEDS) {
      const lesson = generatePractice('figures', seed, 'lesson1');
      const [first, second] = lesson;
      const [pattern, written] = lesson.slice(10);
      if (first.mechanic !== 'choice' || second.mechanic !== 'choice') throw new Error();
      if (pattern.mechanic !== 'choice' || written.mechanic !== 'fill-bar') throw new Error();
      expect([first.answer, second.answer].sort()).toEqual(['half', 'whole']);
      expect(written.example.join('-')).not.toBe(pattern.answer);
    }
  });

  it('"¿cómo se llama?": la figura dibujada es la respuesta', () => {
    for (const exercise of choices((prompt) => prompt.startsWith('¿Cómo se llama'))) {
      expect(exercise.stimulus).toMatchObject({
        notation: { kind: 'figures', figures: [exercise.answer] },
      });
    }
  });

  it('"¿cuál dura más / menos?" responde según lo que dura cada una', () => {
    for (const exercise of choices((prompt) => /^¿Cuál dura (más|menos)/.test(prompt))) {
      const [a, b] = exercise.options.map((option) => option.id);
      const longer = unitsOf(a) > unitsOf(b) ? a : b;
      const shorter = longer === a ? b : a;
      expect(exercise.answer).toBe(exercise.prompt.includes('más') ? longer : shorter);
    }
  });

  it('"la mitad de": la respuesta dura justo la mitad de la figura pedida', () => {
    for (const exercise of choices((prompt) => prompt.includes('la mitad de'))) {
      const asked = exercise.promptParts?.find((part) => typeof part !== 'string');
      if (asked === undefined || typeof asked === 'string') throw new Error();
      expect(unitsOf(exercise.answer) * 2).toBe(unitsOf(asked.figure));
    }
  });

  it('ordenar: el orden pedido es el de las duraciones', () => {
    for (const exercise of everything) {
      if (exercise.mechanic !== 'sequence') continue;
      const sign = exercise.prompt.includes('la que más dura a') ? -1 : 1;
      const units = exercise.answer.map(unitsOf);
      expect(units).toEqual([...units].sort((a, b) => sign * (a - b)));
    }
  });

  it('valor relativo: 1/n con n las que caben en una redonda, entre tres valores seguidos', () => {
    for (const exercise of choices((prompt) => prompt.startsWith('Si la redonda'))) {
      const values = exercise.options.map((option) => Number(option.id));
      expect(values).toHaveLength(3);
      expect(values[1]).toBe(values[0] * 2);
      expect(values[2]).toBe(values[1] * 2);
      const asked = exercise.promptParts?.filter((part) => typeof part !== 'string').at(-1);
      if (asked === undefined || typeof asked === 'string') throw new Error();
      expect(Number(exercise.answer)).toBe(unitsOf('whole') / unitsOf(asked.figure));
      expect(values).toContain(Number(exercise.answer));
    }
  });

  it('equivalencia: cada opción es una fila par y solo la correcta suma lo mismo', () => {
    const pairs = new Set<string>();
    for (const exercise of choices((prompt) => prompt.includes('la misma duración'))) {
      if (exercise.stimulus?.kind !== 'notation') throw new Error();
      const [long] = notationFigures(exercise.stimulus.notation);
      const rows = exercise.options.map((option) => {
        if (option.notation === undefined) throw new Error();
        return notationFigures(option.notation);
      });
      pairs.add(`${long}-${rows[0][0]}`);
      for (const row of rows) {
        expect(row.length % 2).toBe(0);
        expect(new Set(row).size).toBe(1);
      }
      const right = rows[exercise.options.findIndex((option) => option.id === exercise.answer)];
      expect(sum(right)).toBe(unitsOf(long));
      expect(rows.filter((row) => sum(row) === unitsOf(long))).toHaveLength(1);
    }
    expect(pairs.size).toBe(5);
  });

  it('llenar la barra como se quiera: empieza vacía y la redonda no la resuelve sola', () => {
    for (const exercise of fills('complete')) {
      expect(exercise.given).toEqual([]);
      expect(exercise.palette).not.toContain('whole');
      expect(sum(exercise.example)).toBe(exercise.capacity);
    }
    expect(at('lesson1', 4)[0]).toMatchObject({ palette: ['half'], example: ['half', 'half'] });
  });

  it('desde la lección 2, los ritmos para elegir son las mismas figuras en otro orden', () => {
    for (const set of ['lesson2', 'lesson3', 'mixed'] as const) {
      for (const exercise of all(set)) {
        if (exercise.mechanic !== 'choice' || !exercise.prompt.startsWith('Escucha y elige')) {
          continue;
        }
        const sorted = exercise.options.map((option) => option.id.split('-').sort().join());
        expect(new Set(sorted).size).toBe(1);
      }
    }
  });

  it('llenar con regla: "exactamente N" y "combinando", con la barra vacía', () => {
    for (const exercise of [...fills('count'), ...fills('mix')]) {
      expect(exercise.given).toEqual([]);
      if (exercise.rule.kind === 'mix') expect(exercise.palette).toEqual(exercise.rule.figures);
    }
    expect(new Set(at('mixed', 11).map((e) => e.mechanic === 'fill-bar' && e.rule.kind))).toEqual(
      new Set(['count']),
    );
  });

  it('de oído, las opciones no suenan hasta corregir; el patrón es el mismo ritmo reordenado', () => {
    for (const exercise of choices((prompt) => prompt.startsWith('La primera nota'))) {
      expect(exercise.mutedOptions).toBe(true);
      expect(exercise.options).toHaveLength(3);
    }
    for (const pattern of choices((prompt) => prompt.startsWith('Escucha y elige'))) {
      expect(pattern.mutedOptions).toBe(true);
      if (pattern.stimulus?.kind !== 'clips') throw new Error();
      expect(pattern.options).toHaveLength(3);
      const [{ clip }] = pattern.stimulus.clips;
      if (clip.kind !== 'rhythm') throw new Error();
      expect(
        clip.notes.map((note) => Math.round((note.durationMs / SIXTEENTH_MS) * 1000) / 1000),
      ).toEqual(pattern.answer.split('-').map(unitsOf));
      // Un compás solo (4) y un golpe por negra mientras suena, ni uno más.
      expect(clip.pulseOnsetsMs?.length).toBe(
        4 + Math.ceil(sum(pattern.answer.split('-') as FigureId[]) / 4),
      );
      expect(clip.beatsPerBar).toBe(4);
      expect(Math.round(clip.notes[0].atMs / SIXTEENTH_MS)).toBe(16);
    }
  });

  it('dictados: el ritmo llena la barra, usa la figura nueva y trae o no la primera puesta', () => {
    for (const [set, position, featured, withFirst] of [
      ['lesson1', 12, 'quarter', true],
      ['lesson2', 12, 'eighth', true],
      ['lesson3', 14, 'sixteenth', true],
      ['mixed', 10, 'eighth', true],
      ['mixed', 14, 'sixteenth', false],
    ] as const) {
      for (const exercise of at(set, position)) {
        if (exercise.mechanic !== 'fill-bar' || exercise.rule.kind !== 'dictation') {
          throw new Error();
        }
        const { figures } = exercise.rule;
        expect(sum(figures)).toBe(exercise.capacity);
        expect(new Set(figures).size).toBeGreaterThanOrEqual(2);
        expect(figures).toContain(featured);
        expect(exercise.given).toEqual(withFirst ? figures.slice(0, 1) : []);
      }
    }
  });

  it('todo ritmo que suena se puede seguir: cada pulso trae su ataque y la blanca cae en el 1 o el 3', () => {
    const written = fills('dictation').map((exercise) => exercise.example);
    const offered = choices((prompt) => prompt.startsWith('Escucha y elige')).flatMap((exercise) =>
      exercise.options.map((option) => option.id.split('-') as FigureId[]),
    );
    for (const figures of [...written, ...offered]) {
      const starts = figures.map((_, i) => sum(figures.slice(0, i)));
      figures.forEach((figure, i) => {
        if (unitsOf(figure) >= 4) expect(starts[i] % unitsOf(figure)).toBe(0);
      });
      // Dentro de un pulso no se mezclan figuras: 2 corcheas o 4 semicorcheas.
      for (let beat = 0; beat < sum(figures); beat += 4) {
        const inside = figures.filter((_, i) => starts[i] >= beat && starts[i] < beat + 4);
        expect(new Set(inside).size).toBeLessThanOrEqual(1);
      }
    }
    for (const figures of written) expect(figures.at(-1)).not.toBe('sixteenth');
  });

  it('la variante de un fallo conserva posición y mecánica, y cambia la pregunta si puede', () => {
    for (const seed of SEEDS.slice(0, 40)) {
      for (const failed of generatePractice('figures', seed, 'mixed')) {
        const variant = generateVariant('figures', 'mixed', failed, seed + 1000);
        expect(variant.position).toBe(failed.position);
        expect(variant.mechanic).toBe(failed.mechanic);
        expect(variant).not.toEqual(failed);
      }
    }
  });
});

describe('calificar una barra llena', () => {
  const exercise = (rule: FillBarExercise['rule'], given: FigureId[] = []): FillBarExercise => ({
    position: 1,
    skill: 'FiguraLlenarBarra',
    mechanic: 'fill-bar',
    prompt: '',
    explanation: '',
    capacity: 16,
    given,
    palette: FIGURES.map((figure) => figure.id),
    rule,
    example: [],
  });

  it('vale cualquier forma que sume justo la barra y conserve las que traía', () => {
    const complete = exercise({ kind: 'complete' }, ['half']);
    expect(judgeFilledBar(complete, ['half', 'quarter', 'eighth', 'eighth'])).toBe(true);
    expect(judgeFilledBar(complete, ['eighth', 'half', 'eighth', 'quarter'])).toBe(true);
    expect(judgeFilledBar(complete, ['half', 'quarter'])).toBe(false);
    expect(judgeFilledBar(complete, ['half', 'half', 'eighth'])).toBe(false);
    expect(judgeFilledBar(complete, ['quarter', 'quarter', 'quarter', 'quarter'])).toBe(false);
  });

  it('"exactamente N" cuenta todas las figuras', () => {
    const three = exercise({ kind: 'count', count: 3 });
    expect(judgeFilledBar(three, ['half', 'quarter', 'quarter'])).toBe(true);
    expect(judgeFilledBar(three, ['half', 'half'])).toBe(false);
  });

  it('"combinando" exige las dos figuras y solo ellas', () => {
    const mix = exercise({ kind: 'mix', figures: ['half', 'eighth'] });
    expect(judgeFilledBar(mix, ['half', 'eighth', 'eighth', 'eighth', 'eighth'])).toBe(true);
    expect(judgeFilledBar(mix, ['half', 'half'])).toBe(false);
    expect(judgeFilledBar(mix, ['half', 'quarter', 'quarter'])).toBe(false);
  });

  it('un dictado exige justo esas figuras y en ese orden', () => {
    const dictation = exercise({
      kind: 'dictation',
      figures: ['half', 'quarter', 'eighth', 'eighth'],
    });
    expect(judgeFilledBar(dictation, ['half', 'quarter', 'eighth', 'eighth'])).toBe(true);
    expect(judgeFilledBar(dictation, ['quarter', 'half', 'eighth', 'eighth'])).toBe(false);
    expect(judgeFilledBar(dictation, ['half', 'quarter', 'quarter'])).toBe(false);
  });
});
