import { RandomSource } from '../ear-training';
import { figureById, FigureId, FIGURES, halfOf, wholeDivisions } from '../rhythm';
import { exerciseClip, PLAYGROUND_BAR_UNITS } from './figureTheory';
import {
  ChoiceExercise,
  FillBarExercise,
  FillRule,
  LessonExercise,
  LessonOption,
  SequenceExercise,
} from './exercise';
import { PracticeSetId } from './practiceSets';
import { pickOne, randomInt, shuffle, shuffleUnordered } from './random';

/**
 * Práctica del Módulo 3 (figuras musicales), en tres lecciones y una práctica
 * mixta. Las figuras entran de a pocas: redonda y blanca, luego la negra
 * (lección 1), la corchea (2) y la semicorchea (3). Cada lección presenta lo
 * nuevo por separado y después lo mezcla con lo anterior; la mixta usa las
 * cinco desde el primer ejercicio.
 *
 * Cada generador recibe el conjunto de figuras (`pool`) que ya se conocen: ni
 * las preguntas ni las opciones muestran nunca una que aún no se practicó.
 *
 * Límites de lo enseñado (ver `docs/roadmap/etapa-1/modulo-3.md`): nada de
 * silencios ni compases. De oído, una figura sola no se reconoce: siempre hay
 * una referencia (otra figura conocida, o las del mismo ritmo comparadas
 * entre sí).
 */

const ORDER: readonly FigureId[] = FIGURES.map((figure) => figure.id);

/** Las figuras conocidas en cada momento, de la que más dura a la que menos. */
const UP_TO_HALF = ORDER.slice(0, 2);
const UP_TO_QUARTER = ORDER.slice(0, 3);
const UP_TO_EIGHTH = ORDER.slice(0, 4);

/** "blanca" */
const nameOf = (id: FigureId) => figureById(id).name.toLowerCase();
/** "blancas" */
const pluralOf = (id: FigureId) => `${nameOf(id)}s`;
const unitsOf = (id: FigureId) => figureById(id).units;
const totalUnits = (ids: readonly FigureId[]) => ids.reduce((sum, id) => sum + unitsOf(id), 0);

/**
 * Con qué se confunde cada figura a la vista: la que tiene su misma cabeza o
 * los mismos corchetes de más o de menos. Son las opciones que obligan a
 * mirarla de verdad.
 */
const LOOKALIKES: Record<FigureId, readonly [FigureId, FigureId]> = {
  whole: ['half', 'quarter'],
  half: ['whole', 'quarter'],
  quarter: ['half', 'eighth'],
  eighth: ['sixteenth', 'quarter'],
  sixteenth: ['eighth', 'quarter'],
};

/** Hasta dos figuras de `pool` con las que confundir `figure`: primero las parecidas. */
function distractorsFor(figure: FigureId, pool: readonly FigureId[]): FigureId[] {
  const lookalikes = LOOKALIKES[figure].filter((id) => pool.includes(id));
  const others = nearest(figure, pool).filter((id) => !lookalikes.includes(id));
  return [...lookalikes, ...others].slice(0, 2);
}

/** Las demás figuras de `pool`, de la más cercana en duración a la más lejana. */
function nearest(figure: FigureId, pool: readonly FigureId[]): FigureId[] {
  const distance = (id: FigureId) => Math.abs(ORDER.indexOf(id) - ORDER.indexOf(figure));
  return pool.filter((id) => id !== figure).sort((a, b) => distance(a) - distance(b));
}

/** Lo que identifica a cada figura, para la corrección. */
const LOOKS: Record<FigureId, string> = {
  whole: 'cabeza hueca y sin plica',
  half: 'cabeza hueca con plica',
  quarter: 'cabeza rellena con plica y sin corchetes',
  eighth: 'un corchete',
  sixteenth: 'dos corchetes',
};

const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

/** Una opción que es una figura dibujada (o varias en fila). */
function figuresOption(figures: readonly FigureId[], id = figures.join('-')): LessonOption {
  return {
    id,
    label: capitalize(figures.map(nameOf).join(', ')),
    notation: { kind: 'figures', figures },
  };
}

/** De la que más dura a la que menos. */
const byDuration = (ids: readonly FigureId[]) => [...ids].sort((a, b) => unitsOf(b) - unitsOf(a));

/** "una blanca, 2 negras y una corchea" (en el orden en que aparecen). */
function describeFigures(figures: readonly FigureId[]): string {
  const counts = new Map<FigureId, number>();
  figures.forEach((id) => counts.set(id, (counts.get(id) ?? 0) + 1));
  const parts = [...counts].map(([id, n]) =>
    n === 1 ? `una ${nameOf(id)}` : `${n} ${pluralOf(id)}`,
  );
  return parts.length === 1
    ? parts[0]
    : `${parts.slice(0, -1).join(', ')} y ${parts[parts.length - 1]}`;
}

// ---------------------------------------------------------------------------
// Reconocer
// ---------------------------------------------------------------------------

/** "¿Cómo se llama esta figura?" con la figura en grande. */
function nameTheFigure(
  position: number,
  figure: FigureId,
  pool: readonly FigureId[],
  random: RandomSource,
): ChoiceExercise {
  const options = shuffle([figure, ...distractorsFor(figure, pool)], random).map((id) => ({
    id,
    label: figureById(id).name,
  }));
  return {
    position,
    mechanic: 'choice',
    prompt: '¿Cómo se llama esta figura?',
    explanation: `Es la ${nameOf(figure)}: ${LOOKS[figure]}.`,
    stimulus: { kind: 'notation', notation: { kind: 'figures', figures: [figure] }, muted: false },
    options,
    answer: figure,
  };
}

/** "¿Cuál de estas es la negra?" entre figuras dibujadas. */
function findTheFigure(
  position: number,
  figure: FigureId,
  pool: readonly FigureId[],
  random: RandomSource,
): ChoiceExercise {
  return {
    position,
    mechanic: 'choice',
    prompt: `¿Cuál de estas es la ${nameOf(figure)}?`,
    explanation: `La ${nameOf(figure)} tiene ${LOOKS[figure]}.`,
    stimulus: null,
    options: shuffle([figure, ...distractorsFor(figure, pool)], random).map((id) =>
      figuresOption([id]),
    ),
    answer: figure,
  };
}

// ---------------------------------------------------------------------------
// Comparar y relacionar
// ---------------------------------------------------------------------------

/** Dos figuras distintas, vecinas o a dos pasos en la tabla: [la que dura más, la otra]. */
function comparablePair(pool: readonly FigureId[], random: RandomSource): [FigureId, FigureId] {
  const gap = randomInt(1, Math.min(2, pool.length - 1), random);
  const longer = randomInt(0, pool.length - 1 - gap, random);
  return [pool[longer], pool[longer + gap]];
}

/** Por qué una dura más que la otra, contado con "la mitad de" (lo que enseña la tabla). */
function whyLonger(longer: FigureId, shorter: FigureId): string {
  const middle = halfOf(figureById(longer));
  if (middle !== null && middle.id === shorter) {
    return `La ${nameOf(shorter)} dura la mitad de la ${nameOf(longer)}.`;
  }
  return `La ${nameOf(shorter)} dura la mitad de la ${middle?.name.toLowerCase()}, que a su vez dura la mitad de la ${nameOf(longer)}.`;
}

/** "¿Cuál dura más / menos?" mirando las figuras (y oyéndolas, si se tocan). */
function longerByLook(
  position: number,
  pool: readonly FigureId[],
  random: RandomSource,
): ChoiceExercise {
  const [longer, shorter] = comparablePair(pool, random);
  const asksLonger = random() < 0.5;
  return {
    position,
    mechanic: 'choice',
    prompt: asksLonger ? '¿Cuál dura más?' : '¿Cuál dura menos?',
    explanation: whyLonger(longer, shorter),
    stimulus: null,
    options: shuffle([longer, shorter], random).map((id) => figuresOption([id])),
    answer: asksLonger ? longer : shorter,
  };
}

/** "¿Qué figura dura la mitad de 𝅗𝅥?" */
function halfOfFigure(
  position: number,
  figure: FigureId,
  pool: readonly FigureId[],
  random: RandomSource,
): ChoiceExercise {
  const half = halfOf(figureById(figure));
  if (half === null) throw new Error(`Sin mitad: ${figure}`);
  // La que dura el doble (el error de leer la relación al revés) y la mitad
  // de la mitad (el de saltarse un paso); si alguna no existe o aún no se
  // conoce, la siguiente más cercana.
  const distractors = nearest(half.id, pool)
    .filter((id) => id !== figure)
    .slice(0, 2);
  return {
    position,
    mechanic: 'choice',
    prompt: `¿Qué figura dura la mitad de la ${nameOf(figure)}?`,
    promptParts: ['¿Qué figura dura la mitad de ', { figure }, '?'],
    explanation: `La ${half.name.toLowerCase()} dura la mitad de la ${nameOf(figure)}.`,
    stimulus: null,
    options: shuffle([half.id, ...distractors], random).map((id) => figuresOption([id])),
    answer: half.id,
  };
}

/** Ordenar figuras por lo que duran. */
function orderByDuration(
  position: number,
  figures: readonly FigureId[],
  descending: boolean,
  random: RandomSource,
): SequenceExercise {
  const answer = descending ? byDuration(figures) : byDuration(figures).reverse();
  return {
    position,
    mechanic: 'sequence',
    prompt: descending
      ? 'Ordena de la que más dura a la que menos'
      : 'Ordena de la que menos dura a la que más',
    explanation: `${descending ? 'De la que más dura a la que menos' : 'De la que menos dura a la que más'}: ${answer.map(nameOf).join(', ')}.`,
    tiles: shuffleUnordered(answer, random).map((id) => figuresOption([id], id)),
    answer,
  };
}

/** Valores relativos que se ofrecen como opción (la redonda es la unidad). */
const RELATIVE_VALUES = [2, 4, 8, 16] as const;

/** "Si 𝅝 vale 1 unidad, ¿cuánto vale ♩?" */
function relativeValue(
  position: number,
  pool: readonly FigureId[],
  random: RandomSource,
): ChoiceExercise {
  const figure = pickOne(pool.slice(1), random);
  const divisions = wholeDivisions(figureById(figure));
  const values = RELATIVE_VALUES.filter((n) => n <= wholeDivisions(figureById(pool.at(-1)!)));
  // Tres valores seguidos que incluyan el correcto: todos plausibles.
  const index = values.findIndex((n) => n === divisions);
  const first = randomInt(Math.max(0, index - 2), Math.min(index, values.length - 3), random);
  const options = values.slice(first, first + 3).map((n) => ({
    id: String(n),
    label: `1/${n}`,
  }));
  return {
    position,
    mechanic: 'choice',
    prompt: `Si la redonda vale 1 unidad, ¿cuánto vale la ${nameOf(figure)}?`,
    promptParts: ['Si ', { figure: 'whole' }, ' vale 1 unidad, ¿cuánto vale ', { figure }, '?'],
    explanation: `La ${nameOf(figure)} vale 1/${divisions}: caben ${divisions} en una redonda.`,
    stimulus: null,
    options,
    answer: String(divisions),
  };
}

type FigurePair = readonly [FigureId, FigureId];

/** Las equivalencias grandes: una figura y ocho de otra. */
const LARGE_EQUIVALENCES: readonly FigurePair[] = [
  ['whole', 'eighth'],
  ['half', 'sixteenth'],
];

/**
 * Cuántas figuras traen las opciones: todas pares (un número impar se
 * descartaría sin pensar) y la correcta no siempre en el mismo sitio.
 */
const EQUIVALENT_COUNTS: Record<number, readonly number[]> = {
  4: [2, 4, 8],
  8: [4, 6, 8],
};

/**
 * "¿Qué opción tiene la misma duración que esta figura?", con filas de una
 * figura más corta. Parejas de 4 u 8 (la de 2 ya es "la mitad de"; la de 16
 * no cabe escrita en una opción).
 */
function equivalence(position: number, [long, short]: FigurePair): ChoiceExercise {
  const count = unitsOf(long) / unitsOf(short);
  const row = (n: number) => Array.from({ length: n }, () => short);
  return {
    position,
    mechanic: 'choice',
    prompt: '¿Qué opción tiene la misma duración que esta figura?',
    explanation: `Una ${nameOf(long)} vale lo mismo que ${count} ${pluralOf(short)}.`,
    stimulus: { kind: 'notation', notation: { kind: 'figures', figures: [long] }, muted: false },
    options: EQUIVALENT_COUNTS[count].map((n) => figuresOption(row(n), String(n))),
    answer: String(count),
  };
}

// ---------------------------------------------------------------------------
// Llenar la barra
// ---------------------------------------------------------------------------

/** Las figuras que se pueden poner en una barra de una redonda. */
const barFigures = (pool: readonly FigureId[]) => pool.filter((id) => id !== 'whole');

/** Llena `units` con las figuras más largas posibles (una forma correcta de muchas). */
function greedyFill(units: number, allowed: readonly FigureId[]): FigureId[] {
  const figures: FigureId[] = [];
  let left = units;
  for (const id of byDuration(allowed)) {
    while (unitsOf(id) <= left) {
      figures.push(id);
      left -= unitsOf(id);
    }
  }
  return figures;
}

/** Lo que falta no se llena con UNA figura: hay que pensar cómo combinarlas. */
const NEEDS_COMBINING = [5, 6, 7, 9, 10, 11];

/** Completar una barra que ya trae `given`. */
function completeBar(
  position: number,
  given: readonly FigureId[],
  pool: readonly FigureId[],
): FillBarExercise {
  const rest = greedyFill(PLAYGROUND_BAR_UNITS - totalUnits(given), barFigures(pool));
  return {
    position,
    mechanic: 'fill-bar',
    prompt: 'Completa la barra',
    explanation:
      rest.length === 1
        ? `Las figuras deben sumar una redonda, sin pasarse: faltaba ${describeFigures(rest)}.`
        : `Las figuras deben sumar una redonda, sin pasarse. Por ejemplo, faltaban ${describeFigures(rest)}.`,
    capacity: PLAYGROUND_BAR_UNITS,
    given,
    palette: pool,
    rule: { kind: 'complete' },
    example: [...given, ...rest],
  };
}

/** Las figuras puestas de una barra a medias que obliga a combinar. */
function partialBar(pool: readonly FigureId[], random: RandomSource): FigureId[] {
  for (;;) {
    const given = Array.from({ length: randomInt(2, 3, random) }, () =>
      pickOne(barFigures(pool), random),
    );
    if (NEEDS_COMBINING.includes(PLAYGROUND_BAR_UNITS - totalUnits(given))) return given;
  }
}

/**
 * Una forma de llenar la barra con exactamente `count` figuras: se parte de
 * dos blancas y se divide la más larga en dos mitades hasta tenerlas.
 */
function fillWithCount(count: number): FigureId[] {
  const figures: FigureId[] = ['half', 'half'];
  while (figures.length < count) {
    const [longest] = byDuration(figures);
    const half = halfOf(figureById(longest));
    if (half === null) break;
    figures.splice(figures.indexOf(longest), 1, half.id, half.id);
  }
  return byDuration(figures);
}

/** Cantidades que obligan a combinar (4 negras, 2 blancas u 8 corcheas salen solas). */
const FILL_COUNTS = [3, 5, 6, 7] as const;
/** Parejas para "combinando": las dos caben juntas sin decenas de semicorcheas. */
const FILL_MIXES: readonly FigurePair[] = [
  ['half', 'quarter'],
  ['half', 'eighth'],
  ['quarter', 'eighth'],
];

/** Llenar una barra vacía con una condición: exactamente N figuras, o combinando dos. */
function fillWithRule(
  position: number,
  kind: 'count' | 'mix',
  pool: readonly FigureId[],
  random: RandomSource,
): FillBarExercise {
  let rule: FillRule;
  let example: FigureId[];
  let prompt: string;
  if (kind === 'count') {
    const count = pickOne(FILL_COUNTS, random);
    rule = { kind, count };
    example = fillWithCount(count);
    prompt = `Llena la barra usando exactamente ${count} figuras`;
  } else {
    const [longer, shorter] = pickOne(FILL_MIXES, random);
    rule = { kind, figures: [longer, shorter] };
    example = [longer, ...greedyFill(PLAYGROUND_BAR_UNITS - unitsOf(longer), [shorter])];
    prompt = `Llena la barra combinando ${pluralOf(longer)} y ${pluralOf(shorter)}`;
  }
  return {
    position,
    mechanic: 'fill-bar',
    prompt,
    explanation: `Hay varias formas de hacerlo. Por ejemplo, con ${describeFigures(example)}.`,
    capacity: PLAYGROUND_BAR_UNITS,
    given: [],
    palette: rule.kind === 'mix' ? rule.figures : pool,
    rule,
    example,
  };
}

// ---------------------------------------------------------------------------
// Figuras unidas por barras
// ---------------------------------------------------------------------------

/** "¿Qué figuras son estas?" con corcheas o semicorcheas unidas. */
function beamedFigures(
  position: number,
  figure: 'eighth' | 'sixteenth',
  pool: readonly FigureId[],
  random: RandomSource,
): ChoiceExercise {
  const count = figure === 'eighth' ? randomInt(2, 4, random) : pickOne([2, 4], random);
  const row = (id: FigureId) => Array.from({ length: count }, () => id);
  const options = shuffle([figure, ...distractorsFor(figure, pool)], random).map((id) =>
    figuresOption(row(id)),
  );
  const bars = figure === 'eighth' ? 'una barra' : 'dos barras';
  return {
    position,
    mechanic: 'choice',
    prompt: '¿Qué figuras son estas?',
    explanation: `Son ${count} ${pluralOf(figure)}: unidas con ${bars} se escriben distinto, pero duran lo mismo.`,
    stimulus: { kind: 'notation', notation: { kind: 'beamed', figure, count }, muted: false },
    options,
    answer: row(figure).join('-'),
    // Si sonaran, bastaría comparar sonidos: hay que leer las barras.
    mutedOptions: true,
  };
}

// ---------------------------------------------------------------------------
// Oído (siempre con referencia)
// ---------------------------------------------------------------------------

/** Cómo suena la segunda respecto a la negra, sin hablar de "el doble". */
const AGAINST_QUARTER: Record<FigureId, string> = {
  whole: 'La segunda dura lo mismo que cuatro negras: es una redonda.',
  half: 'La segunda dura lo mismo que dos negras: es una blanca.',
  quarter: 'Las dos duran lo mismo: la segunda también es una negra.',
  eighth: 'La segunda dura la mitad de la negra: es una corchea.',
  sixteenth: 'La segunda dura la mitad de la mitad de la negra: es una semicorchea.',
};

/** La primera es una negra; ¿qué figura es la segunda? */
function againstReference(
  position: number,
  pool: readonly FigureId[],
  random: RandomSource,
): ChoiceExercise {
  const hidden = pickOne(pool, random);
  const left = pool.filter((id) => id !== hidden);
  const options = shuffle([hidden, ...shuffle(left, random).slice(0, 2)], random);
  return {
    position,
    mechanic: 'choice',
    prompt: 'La primera nota es una negra. ¿Qué figura es la segunda?',
    explanation: AGAINST_QUARTER[hidden],
    stimulus: { kind: 'reference', known: 'quarter', hidden },
    options: byDuration(options).map((id) => figuresOption([id])),
    answer: hidden,
    mutedOptions: true,
  };
}

/**
 * Todo ritmo que suena se arma con trozos, nunca con figuras sueltas al azar:
 * una figura larga o un grupo de cortas que llena un pulso de negra. Así cada
 * pulso trae su ataque y el ritmo se sigue contando. Barajando figuras
 * sueltas salían ritmos como semicorchea-negra-semicorchea-negra, con todo a
 * contratiempo del pulso: imposibles de seguir para quien recién empieza.
 */
type Cell = readonly FigureId[];
const HALF: Cell = ['half'];
const QUARTER: Cell = ['quarter'];
const EIGHTHS: Cell = ['eighth', 'eighth'];
const SIXTEENTHS: Cell = ['sixteenth', 'sixteenth', 'sixteenth', 'sixteenth'];

/**
 * ¿Un trozo puede empezar tras `units`? Solo en un múltiplo de lo que dura: la
 * blanca en el pulso 1 o el 3, los de un pulso en cualquiera.
 */
const fitsAt = (cell: Cell, units: number) => units % totalUnits(cell) === 0;

/** Todas las formas distintas de ordenar unos trozos. */
function arrangements(cells: readonly Cell[]): Cell[][] {
  if (cells.length <= 1) return [[...cells]];
  const seen = new Set<Cell>();
  const result: Cell[][] = [];
  cells.forEach((first, index) => {
    if (seen.has(first)) return;
    seen.add(first);
    const rest = [...cells.slice(0, index), ...cells.slice(index + 1)];
    arrangements(rest).forEach((tail) => result.push([first, ...tail]));
  });
  return result;
}

/** Los órdenes en que cada trozo cae en su sitio, ya como figuras. */
function steadyRhythms(cells: readonly Cell[]): FigureId[][] {
  return arrangements(cells)
    .filter((order) => order.every((cell, i) => fitsAt(cell, totalUnits(order.slice(0, i).flat()))))
    .map((order) => order.flat());
}

/** Los ritmos de "Escucha y elige", por las dos figuras cortas que contrastan. */
const QUARTERS_AND_EIGHTHS = steadyRhythms([QUARTER, QUARTER, EIGHTHS, EIGHTHS]);
const QUARTERS_AND_SIXTEENTHS = steadyRhythms([QUARTER, QUARTER, SIXTEENTHS]);
const EIGHTHS_AND_SIXTEENTHS = steadyRhythms([EIGHTHS, EIGHTHS, SIXTEENTHS]);
const SHORT_CONTRASTS = [QUARTERS_AND_EIGHTHS, QUARTERS_AND_SIXTEENTHS, EIGHTHS_AND_SIXTEENTHS];

/** Con corcheas: contra negras solas, o con una blanca que llena medio compás. */
const EIGHTH_RHYTHMS = [
  steadyRhythms([QUARTER, QUARTER, QUARTER, EIGHTHS]),
  steadyRhythms([HALF, QUARTER, EIGHTHS]),
];

/**
 * Los de la lección 1. La blanca en medio (negra, blanca, negra) solo se usa
 * para reconocerla entre opciones: hacen falta tres órdenes, y ahí todo sigue
 * cayendo en un pulso. No se pide escribirla.
 */
const HALF_AND_QUARTERS = steadyRhythms([HALF, QUARTER, QUARTER]);
const HALF_IN_THE_MIDDLE: readonly FigureId[] = ['quarter', 'half', 'quarter'];

/**
 * Escuchar un ritmo y elegir cómo se escribe, entre tres de `rhythms`. Todos
 * tienen LAS MISMAS figuras en distinto orden: solo el oído los distingue.
 */
function patternByEar(
  position: number,
  rhythms: readonly (readonly FigureId[])[],
  random: RandomSource,
): ChoiceExercise {
  const patterns = shuffle(rhythms, random).slice(0, 3);
  const answer = pickOne(patterns, random);
  return {
    position,
    mechanic: 'choice',
    prompt: 'Escucha y elige cómo se escribe',
    explanation: `Sonó: ${answer.map(nameOf).join(', ')}.`,
    stimulus: {
      kind: 'clips',
      clips: [{ name: 'El ritmo', clip: exerciseClip(answer, { countIn: true }) }],
    },
    options: patterns.map((pattern) => figuresOption(pattern)),
    answer: answer.join('-'),
    mutedOptions: true,
  };
}

/** Trozos con los que se arman los dictados. */
const DICTATION_CELLS = {
  basic: [HALF, QUARTER, EIGHTHS],
  short: [QUARTER, EIGHTHS, SIXTEENTHS],
} as const satisfies Record<string, readonly Cell[]>;

/**
 * Un ritmo que llena la barra justa, con al menos dos figuras distintas y
 * `featured` entre ellas. No termina en semicorcheas: el oído espera que las
 * notas rápidas lleguen a una más larga, y cortadas ahí no se sabe cuántas eran.
 */
function dictationRhythm(
  cells: readonly Cell[],
  featured: FigureId,
  random: RandomSource,
): FigureId[] {
  for (;;) {
    const figures: FigureId[] = [];
    while (totalUnits(figures) < PLAYGROUND_BAR_UNITS) {
      const fitting = cells.filter(
        (cell) =>
          fitsAt(cell, totalUnits(figures)) &&
          totalUnits(figures) + totalUnits(cell) <= PLAYGROUND_BAR_UNITS,
      );
      figures.push(...pickOne(fitting, random));
    }
    const varied = new Set(figures).size >= 2 && figures.includes(featured);
    const resolved = figures.at(-1) !== 'sixteenth';
    if (varied && resolved && figures.length >= 3 && figures.length <= 8) return figures;
  }
}

/**
 * Escuchar un ritmo y escribirlo en la barra. Con `withFirst` trae puesta la
 * primera figura (una referencia más); sin ella, la única referencia es que
 * todo dura una redonda.
 */
function dictation(
  position: number,
  figures: readonly FigureId[],
  pool: readonly FigureId[],
  withFirst: boolean,
): FillBarExercise {
  return {
    position,
    mechanic: 'fill-bar',
    prompt: 'Escucha y escribe el ritmo en la barra',
    explanation: `Sonó: ${figures.map(nameOf).join(', ')}.`,
    capacity: PLAYGROUND_BAR_UNITS,
    given: withFirst ? figures.slice(0, 1) : [],
    palette: barFigures(pool),
    rule: { kind: 'dictation', figures },
    example: figures,
  };
}

// ---------------------------------------------------------------------------
// Las lecciones
// ---------------------------------------------------------------------------

/** Lección 1: redonda y blanca; desde el ejercicio 5, también la negra. */
function wholeHalfQuarter(random: RandomSource): LessonExercise[] {
  const [named, found] = shuffle(UP_TO_HALF, random);
  const byEar = patternByEar(11, [...HALF_AND_QUARTERS, HALF_IN_THE_MIDDLE], random);
  // El dictado no repite el ritmo que se acaba de oír en el 11.
  const written = pickOne(
    HALF_AND_QUARTERS.filter((rhythm) => rhythm.join('-') !== byEar.answer),
    random,
  );
  return [
    nameTheFigure(1, named, UP_TO_HALF, random),
    findTheFigure(2, found, UP_TO_HALF, random),
    longerByLook(3, UP_TO_HALF, random),
    completeBar(4, ['half'], UP_TO_HALF),
    findTheFigure(5, 'quarter', UP_TO_QUARTER, random),
    nameTheFigure(6, pickOne(['half', 'quarter'], random), UP_TO_QUARTER, random),
    halfOfFigure(7, pickOne(UP_TO_HALF, random), UP_TO_QUARTER, random),
    orderByDuration(8, UP_TO_QUARTER, true, random),
    equivalence(9, ['whole', 'quarter']),
    againstReference(10, UP_TO_QUARTER, random),
    byEar,
    dictation(12, written, UP_TO_QUARTER, true),
  ];
}

/** Lección 2: entra la corchea, suelta y unida. */
function withEighth(random: RandomSource): LessonExercise[] {
  const pool = UP_TO_EIGHTH;
  return [
    findTheFigure(1, 'eighth', pool, random),
    nameTheFigure(2, pickOne(['quarter', 'eighth'], random), pool, random),
    beamedFigures(3, 'eighth', pool, random),
    halfOfFigure(4, 'quarter', pool, random),
    orderByDuration(5, pool, true, random),
    relativeValue(6, pool, random),
    equivalence(7, ['half', 'eighth']),
    againstReference(8, barFigures(pool), random),
    completeBar(9, partialBar(pool, random), pool),
    patternByEar(10, pickOne(EIGHTH_RHYTHMS, random), random),
    fillWithRule(11, pickOne(['count', 'mix'], random), pool, random),
    dictation(12, dictationRhythm(DICTATION_CELLS.basic, 'eighth', random), pool, true),
  ];
}

/** Lección 3: entra la semicorchea; desde el ejercicio 7, las cinco mezcladas. */
function withSixteenth(random: RandomSource): LessonExercise[] {
  return [
    findTheFigure(1, 'sixteenth', ORDER, random),
    nameTheFigure(2, pickOne(['eighth', 'sixteenth'], random), ORDER, random),
    beamedFigures(3, 'sixteenth', ORDER, random),
    halfOfFigure(4, 'eighth', ORDER, random),
    equivalence(5, ['quarter', 'sixteenth']),
    againstReference(6, ['quarter', 'eighth', 'sixteenth'], random),
    orderByDuration(7, ORDER, false, random),
    beamedFigures(8, pickOne(['eighth', 'sixteenth'], random), ORDER, random),
    relativeValue(9, ORDER, random),
    completeBar(10, partialBar(ORDER, random), ORDER),
    patternByEar(11, EIGHTHS_AND_SIXTEENTHS, random),
    fillWithRule(12, pickOne(['count', 'mix'], random), ORDER, random),
    patternByEar(13, QUARTERS_AND_SIXTEENTHS, random),
    dictation(14, dictationRhythm(DICTATION_CELLS.short, 'sixteenth', random), ORDER, false),
  ];
}

/** Práctica mixta: las cinco desde el principio, siempre a la dificultad más alta. */
function allMixed(random: RandomSource): LessonExercise[] {
  const [contrastA, contrastB] = shuffle(SHORT_CONTRASTS, random);
  return [
    nameTheFigure(1, pickOne(ORDER, random), ORDER, random),
    beamedFigures(2, pickOne(['eighth', 'sixteenth'], random), ORDER, random),
    longerByLook(3, ORDER, random),
    relativeValue(4, ORDER, random),
    equivalence(5, pickOne(LARGE_EQUIVALENCES, random)),
    orderByDuration(6, ORDER, random() < 0.5, random),
    againstReference(7, barFigures(ORDER), random),
    completeBar(8, partialBar(ORDER, random), ORDER),
    patternByEar(9, contrastA, random),
    dictation(10, dictationRhythm(DICTATION_CELLS.basic, 'eighth', random), ORDER, true),
    fillWithRule(11, 'count', ORDER, random),
    patternByEar(12, contrastB, random),
    fillWithRule(13, 'mix', ORDER, random),
    dictation(14, dictationRhythm(DICTATION_CELLS.short, 'sixteenth', random), ORDER, false),
  ];
}

export function generateModule3Practice(
  set: PracticeSetId,
  random: RandomSource,
): LessonExercise[] {
  switch (set) {
    case 'lesson1':
      return wholeHalfQuarter(random);
    case 'lesson2':
      return withEighth(random);
    case 'lesson3':
      return withSixteenth(random);
    case 'mixed':
      return allMixed(random);
  }
}
