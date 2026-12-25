import { RandomSource } from '../ear-training';
import {
  barUnitsOf,
  FigureId,
  FIGURES,
  FOUR_FOUR,
  isRestId,
  Meter,
  meterLabel,
  METERS,
  QUARTER_UNITS,
  restIdOf,
  WrittenId,
  writtenName,
  writtenUnits,
} from '../rhythm';
import {
  ChoiceExercise,
  ClipChoiceExercise,
  FillBarExercise,
  LessonExercise,
  LessonOption,
  PlaceBarsExercise,
  SequenceExercise,
  silencedFigures,
  SilenceExercise,
  TapExercise,
} from './exercise';
import { meterClip } from './meterTheory';
import { PracticeSetId } from './practiceSets';
import { pickOne, shuffle, shuffleUnordered } from './random';

/**
 * Práctica del Módulo 5 (silencios), en dos lecciones y una mixta. Un silencio
 * tiene dos dificultades y cada lección las trabaja en este orden: reconocer
 * su dibujo (y que dura lo mismo que su figura) y sentir que el pulso sigue
 * aunque nada suene (oírlo, tocarlo y escribirlo).
 *
 * Reglas (ver `docs/roadmap/etapa-1/modulo-5.md`):
 * - El silencio de corchea va siempre DESPUÉS de su corchea, nunca delante:
 *   callar en el pulso y sonar entre dos es el contratiempo, y tiene su módulo.
 *   Por lo mismo, nunca negra-blanca-negra (síncopa).
 * - La semicorchea y su silencio solo se leen; de oído, hasta la corchea.
 * - Todo compás que suena dice cuál es: sin eso, contar sus pulsos es adivinar.
 * - En 3/4 no se escribe el silencio de blanca: se usan dos de negra.
 */

const THREE_FOUR: Meter = METERS[0];
const QUARTER_METERS: readonly Meter[] = [THREE_FOUR, FOUR_FOUR];

const ORDER: readonly FigureId[] = FIGURES.map((figure) => figure.id);
/** Lo que entra en cada lección, de la que más dura a la que menos. */
const LONG = ORDER.slice(0, 3);
const SHORT = ORDER.slice(2);

type Rhythm = readonly WrittenId[];

const H = 'half';
const Q = 'quarter';
const E = 'eighth';
const S = 'sixteenth';
const RH = restIdOf(H);
const RQ = restIdOf(Q);
const RE = restIdOf(E);

const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);
const listNames = (written: Rhythm) => written.map(writtenName).join(', ');

const numberOption = (value: number): LessonOption => ({ id: String(value), label: String(value) });
const writtenOption = (written: Rhythm): LessonOption => ({
  id: written.join('-'),
  label: capitalize(listNames(written)),
  notation: { kind: 'figures', figures: written },
});

// ---------------------------------------------------------------------------
// Reconocer
// ---------------------------------------------------------------------------

/** Cómo se reconoce cada silencio: los trucos de la teoría. */
const LOOKS: Record<FigureId, string> = {
  whole: 'es un rectángulo que cuelga de la línea',
  half: 'es un rectángulo sentado sobre la línea',
  quarter: 'es un zigzag, como un rayo',
  eighth: 'tiene una bolita, así como la corchea tiene un corchete',
  sixteenth: 'tiene dos bolitas, así como la semicorchea tiene dos corchetes',
};

/** Con qué se confunde cada silencio a la vista. */
const LOOKALIKES: Record<FigureId, readonly [FigureId, FigureId]> = {
  whole: [H, Q],
  half: ['whole', Q],
  quarter: [E, H],
  eighth: [S, Q],
  sixteenth: [E, Q],
};

/** La figura y otras dos de `pool`: primero las parecidas. */
function choicesFor(figure: FigureId, pool: readonly FigureId[]): FigureId[] {
  const known = LOOKALIKES[figure].filter((id) => pool.includes(id));
  const others = pool.filter((id) => id !== figure && !known.includes(id));
  return [figure, ...[...known, ...others].slice(0, 2)];
}

/** "¿Cuál es el silencio de negra?" entre silencios dibujados. */
function findRest(
  position: number,
  figure: FigureId,
  pool: readonly FigureId[],
  random: RandomSource,
): ChoiceExercise {
  const name = writtenName(restIdOf(figure));
  return {
    position,
    mechanic: 'choice',
    prompt: `¿Cuál es el ${name}?`,
    explanation: `El ${name} ${LOOKS[figure]}.`,
    stimulus: null,
    options: shuffle(choicesFor(figure, pool), random).map((id) => writtenOption([restIdOf(id)])),
    answer: restIdOf(figure),
  };
}

/** "¿Cómo se llama este silencio?" con el silencio en grande. */
function nameRest(
  position: number,
  figure: FigureId,
  pool: readonly FigureId[],
  random: RandomSource,
): ChoiceExercise {
  const rest = restIdOf(figure);
  return {
    position,
    mechanic: 'choice',
    prompt: '¿Cómo se llama este silencio?',
    explanation: `Es el ${writtenName(rest)}: ${LOOKS[figure]}.`,
    stimulus: { kind: 'notation', notation: { kind: 'figures', figures: [rest] }, muted: false },
    options: shuffle(choicesFor(figure, pool), random).map((id) => ({
      id: restIdOf(id),
      label: capitalize(writtenName(restIdOf(id))),
    })),
    answer: rest,
  };
}

/** Emparejar una figura con su silencio, en un sentido o en el otro. */
function matchDuration(
  position: number,
  figure: FigureId,
  asks: 'rest' | 'figure',
  pool: readonly FigureId[],
  random: RandomSource,
): ChoiceExercise {
  const [shown, wanted] = asks === 'rest' ? [figure, restIdOf(figure)] : [restIdOf(figure), figure];
  return {
    position,
    mechanic: 'choice',
    prompt:
      asks === 'rest'
        ? '¿Qué silencio dura lo mismo que esta figura?'
        : '¿Qué figura dura lo mismo que este silencio?',
    explanation: `La ${writtenName(figure)} y el ${writtenName(restIdOf(figure))} duran lo mismo.`,
    stimulus: { kind: 'notation', notation: { kind: 'figures', figures: [shown] }, muted: false },
    options: shuffle(choicesFor(figure, pool), random).map((id) =>
      writtenOption([asks === 'rest' ? restIdOf(id) : id]),
    ),
    answer: wanted,
  };
}

function orderRests(
  position: number,
  figures: readonly FigureId[],
  random: RandomSource,
): SequenceExercise {
  // `ORDER` va de la que más dura a la que menos.
  const answer = ORDER.filter((id) => figures.includes(id)).map(restIdOf);
  return {
    position,
    mechanic: 'sequence',
    prompt: 'Ordena del silencio que más dura al que menos',
    explanation: `Duran como sus figuras: ${listNames(answer)}.`,
    tiles: shuffleUnordered(answer, random).map((id) => writtenOption([id])),
    answer,
  };
}

// ---------------------------------------------------------------------------
// Sumar: un silencio también ocupa el compás
// ---------------------------------------------------------------------------

interface Gap {
  readonly meter: Meter;
  readonly written: Rhythm;
  readonly missing: FigureId;
}

const gap = (meter: Meter, written: Rhythm, missing: FigureId): Gap => ({
  meter,
  written,
  missing,
});

const LONG_GAPS: readonly Gap[] = [
  gap(FOUR_FOUR, [H], H),
  gap(FOUR_FOUR, [Q, Q], H),
  gap(FOUR_FOUR, [H, Q], Q),
  gap(FOUR_FOUR, [Q, Q, Q], Q),
];
const SHORT_GAPS: readonly Gap[] = [
  gap(FOUR_FOUR, [H, Q, E], E),
  gap(FOUR_FOUR, [Q, Q, Q, E], E),
  gap(THREE_FOUR, [Q, Q, E], E),
  gap(THREE_FOUR, [H, E], E),
  gap(THREE_FOUR, [H], Q),
  gap(THREE_FOUR, [Q, Q, E, S], S),
];
/** Con otro silencio ya puesto: también hay que sumarlo. */
const GAPS_WITH_RESTS: readonly Gap[] = [
  gap(FOUR_FOUR, [Q, RQ], H),
  gap(FOUR_FOUR, [H, RQ], Q),
  gap(FOUR_FOUR, [Q, RQ, Q, E], E),
  gap(THREE_FOUR, [Q, RQ, E], E),
  gap(THREE_FOUR, [E, RE, Q], Q),
  gap(THREE_FOUR, [Q, RQ, E, S], S),
];

/** "¿Qué silencio falta para completar el compás?" */
function missingRest(
  position: number,
  { meter, written, missing }: Gap,
  pool: readonly FigureId[],
  random: RandomSource,
): ChoiceExercise {
  const rest = restIdOf(missing);
  return {
    position,
    mechanic: 'choice',
    prompt: `¿Qué silencio falta en este compás de ${meterLabel(meter)}?`,
    explanation: `Falta lo que dura una ${writtenName(missing)}: va el ${writtenName(rest)}.`,
    stimulus: { kind: 'score', meter, bars: 1, figures: written, missing: rest },
    options: shuffle(choicesFor(missing, pool), random).map((id) => writtenOption([restIdOf(id)])),
    answer: rest,
    meter,
  };
}

/** Compases con silencios: bien llenos, a los que les falta y a los que les sobra. */
const FILLED: Record<string, Record<'right' | 'short' | 'long', readonly Rhythm[]>> = {
  '3/4': {
    right: [
      [H, RQ],
      [Q, RQ, Q],
      [Q, Q, E, RE],
    ],
    short: [
      [Q, RQ],
      [Q, E, RE],
      [E, RE, Q],
    ],
    long: [
      [H, RQ, Q],
      [Q, RQ, H],
      [H, RH],
    ],
  },
  '4/4': {
    right: [
      [H, RQ, Q],
      [Q, RQ, H],
      [H, Q, RQ],
      [Q, Q, E, RE, Q],
    ],
    short: [
      [H, RQ],
      [Q, RQ, Q],
      [Q, Q, RQ],
    ],
    long: [
      [H, RQ, H],
      [Q, RQ, H, Q],
      [H, RH, Q],
    ],
  },
};

function wellFilled(position: number, meter: Meter, random: RandomSource): ChoiceExercise {
  const label = meterLabel(meter);
  const { right, short, long } = FILLED[label];
  const answer = pickOne(right, random);
  return {
    position,
    mechanic: 'choice',
    prompt: `¿Cuál de estos llena justo un compás de ${label}?`,
    explanation: `Los silencios también suman: en ${label} cabe lo mismo que en ${meter.beats} negras.`,
    stimulus: null,
    options: shuffle([answer, pickOne(short, random), pickOne(long, random)], random).map(
      writtenOption,
    ),
    answer: answer.join('-'),
    meter,
  };
}

/** Compases que se suman con facilidad, para separarlos con una barra. */
const PLAIN_BARS: Record<string, readonly Rhythm[]> = {
  '3/4': [
    [Q, RQ, Q],
    [Q, Q, RQ],
    [H, RQ],
  ],
  '4/4': [
    [H, RQ, Q],
    [Q, RQ, H],
    [Q, Q, RH],
    [H, Q, RQ],
  ],
};

function placeBar(position: number, meter: Meter, random: RandomSource): PlaceBarsExercise {
  const label = meterLabel(meter);
  return {
    position,
    mechanic: 'place-bars',
    prompt: `Pon la barra de compás en este ${label}`,
    explanation: `Cada compás de ${label} dura ${meter.beats} negras, contando los silencios.`,
    meter,
    bars: 2,
    figures: shuffle(PLAIN_BARS[label], random).slice(0, 2).flat(),
    byEar: false,
    showSignature: true,
    showCount: false,
    answer: [barUnitsOf(meter)],
  };
}

/** Llenar un compás vacío combinando figuras y silencios. */
function fillWithRests(
  position: number,
  meter: Meter,
  figures: readonly FigureId[],
  example: Rhythm,
  count?: number,
): FillBarExercise {
  const label = meterLabel(meter);
  return {
    position,
    mechanic: 'fill-bar',
    prompt:
      count === undefined
        ? `Llena este compás de ${label} con figuras y silencios`
        : `Llena un compás de ${label} con exactamente ${count} silencio${count === 1 ? '' : 's'}`,
    explanation: `Combina figuras y silencios. Por ejemplo: ${listNames(example)}.`,
    capacity: barUnitsOf(meter),
    given: [],
    palette: [
      ...figures,
      ...figures.map(restIdOf).filter((id) => id !== RH || meter !== THREE_FOUR),
    ],
    rule: { kind: 'rests', ...(count !== undefined && { count }) },
    example,
    meter,
  };
}

/** Cuántos silencios se piden, con una forma de ponerlos. */
const REST_COUNTS: Record<string, readonly { count: number; example: Rhythm }[]> = {
  '3/4': [
    { count: 1, example: [H, RQ] },
    { count: 2, example: [E, RE, Q, RQ] },
  ],
  '4/4': [
    { count: 2, example: [Q, RQ, Q, RQ] },
    { count: 3, example: [Q, RQ, E, RE, RQ] },
  ],
};

function fillWithCount(position: number, meter: Meter, random: RandomSource): FillBarExercise {
  const { count, example } = pickOne(REST_COUNTS[meterLabel(meter)], random);
  return fillWithRests(position, meter, [H, Q, E], example, count);
}

// ---------------------------------------------------------------------------
// Oír el silencio
// ---------------------------------------------------------------------------

const heard = (meter: Meter, written: Rhythm) => meterClip(meter, written, { countIn: true });

interface RestContrast {
  readonly meter: Meter;
  readonly withRest: Rhythm;
  readonly without: readonly [Rhythm, Rhythm];
}

/** Una nota larga llena ese pulso; un silencio lo deja solo. */
const LONG_CONTRASTS: readonly RestContrast[] = [
  {
    meter: FOUR_FOUR,
    withRest: [Q, RQ, Q, Q],
    without: [
      [H, Q, Q],
      [Q, Q, Q, Q],
    ],
  },
  {
    meter: FOUR_FOUR,
    withRest: [Q, RQ, H],
    without: [
      [H, H],
      [H, Q, Q],
    ],
  },
];
/** Notas cortadas contra notas enteras. */
const SHORT_CONTRASTS: readonly RestContrast[] = [
  {
    meter: FOUR_FOUR,
    withRest: [E, RE, E, RE, E, RE, E, RE],
    without: [
      [Q, Q, Q, Q],
      [H, H],
    ],
  },
  {
    meter: THREE_FOUR,
    withRest: [E, RE, E, RE, E, RE],
    without: [
      [Q, Q, Q],
      [H, Q],
    ],
  },
];

const LETTERS = ['A', 'B', 'C'] as const;

/** "¿En cuál hay silencios?" entre tres ritmos que se escuchan. */
function whichHasRest(
  position: number,
  { meter, withRest, without }: RestContrast,
  random: RandomSource,
): ClipChoiceExercise {
  const answer = withRest.join('-');
  return {
    position,
    mechanic: 'clip-choice',
    prompt: `¿En cuál de estos compases de ${meterLabel(meter)} hay silencio?`,
    explanation: 'En ese, entre una nota y otra solo queda el pulso.',
    options: shuffle([withRest, ...without], random).map((written, index) => ({
      id: written.join('-'),
      label: LETTERS[index],
      clip: heard(meter, written),
      reveal: written === withRest ? 'Hay' : 'No hay',
    })),
    answer,
  };
}

/** "¿En qué pulso está el silencio?": una negra por pulso y una callada. */
function whichBeat(position: number, meter: Meter, beat: number): ChoiceExercise {
  const beats = Array.from({ length: meter.beats }, (_, index) => index + 1);
  return {
    position,
    mechanic: 'choice',
    prompt: `Escucha este compás de ${meterLabel(meter)}: ¿en qué pulso está el silencio?`,
    explanation: `En el pulso ${beat} no sonó ninguna nota: ahí está el silencio.`,
    stimulus: {
      kind: 'clips',
      clips: [
        {
          name: 'El ritmo',
          clip: heard(
            meter,
            beats.map((number) => (number === beat ? RQ : Q)),
          ),
        },
      ],
    },
    options: beats.map(numberOption),
    answer: String(beat),
  };
}

const startOf = (written: Rhythm, index: number) =>
  written.slice(0, index).reduce((sum, id) => sum + writtenUnits(id), 0);
/** La segunda corchea de un pulso: la única que se calla (ver las reglas). */
const isOffbeat = (figures: readonly FigureId[], index: number) =>
  startOf(figures, index) % QUARTER_UNITS !== 0;

/**
 * Silenciar lo que no suena: `beats` negras y `offbeats` segundas corcheas. La
 * primera nota siempre suena, para saber dónde empieza.
 */
function silence(
  position: number,
  meter: Meter,
  figures: readonly FigureId[],
  silent: { readonly beats: number; readonly offbeats: number },
  random: RandomSource,
): SilenceExercise {
  const indices = figures.map((_, index) => index);
  const beats = indices.filter((index) => index > 0 && figures[index] === Q);
  const offbeats = indices.filter((index) => isOffbeat(figures, index));
  const answer = [
    ...shuffle(beats, random).slice(0, silent.beats),
    ...shuffle(offbeats, random).slice(0, silent.offbeats),
  ].sort((a, b) => a - b);
  return {
    position,
    mechanic: 'silence',
    prompt: 'Escucha y silencia las figuras que no suenan',
    explanation: `Sonó: ${listNames(silencedFigures(figures, answer))}.`,
    meter,
    figures,
    answer,
  };
}

const FOUR_QUARTERS: readonly FigureId[] = [Q, Q, Q, Q];
/** Compases con dos pares de corcheas: hay más de una que podría callar. */
const WITH_EIGHTHS: readonly (readonly FigureId[])[] = [
  [Q, E, E, Q, E, E],
  [E, E, Q, E, E, Q],
  [E, E, Q, Q, E, E],
  [Q, E, E, E, E, Q],
];

/** Escuchar y elegir cómo se escribe, entre tres que suenan distinto. */
function patternByEar(
  position: number,
  rhythms: readonly Rhythm[],
  random: RandomSource,
): ChoiceExercise {
  const options = shuffle(rhythms, random).slice(0, 3);
  const answer = pickOne(options, random);
  return {
    position,
    mechanic: 'choice',
    prompt: `Escucha este compás de ${meterLabel(FOUR_FOUR)} y elige cómo se escribe`,
    explanation: `Sonó: ${listNames(answer)}.`,
    stimulus: { kind: 'clips', clips: [{ name: 'El ritmo', clip: heard(FOUR_FOUR, answer) }] },
    options: options.map(writtenOption),
    answer: answer.join('-'),
    mutedOptions: true,
  };
}

const LONG_RHYTHMS: readonly Rhythm[] = [
  [H, RH],
  [Q, Q, RH],
  [H, Q, RQ],
  [Q, RQ, H],
  [Q, RQ, Q, Q],
  [Q, Q, RQ, Q],
  [Q, RQ, Q, RQ],
];

type Cell = readonly WrittenId[];
const QUARTER: Cell = [Q];
const REST: Cell = [RQ];
const EIGHTHS: Cell = [E, E];
const CUT: Cell = [E, RE];

/** Todas las formas distintas de ordenar unos trozos de un pulso, ya como lo escrito. */
function arrangements(cells: readonly Cell[]): Cell[][] {
  if (cells.length === 0) return [[]];
  return [...new Set(cells)].flatMap((first) => {
    const rest = [...cells];
    rest.splice(cells.indexOf(first), 1);
    return arrangements(rest).map((tail) => [first, ...tail]);
  });
}

const CUT_ORDERS = arrangements([QUARTER, QUARTER, EIGHTHS, CUT]);
const CUT_RHYTHMS: readonly Rhythm[] = CUT_ORDERS.map((cells) => cells.flat());

/**
 * Tres ritmos con las dos corcheas en pulsos distintos: se reconocen por ellas.
 * Que solo cambie una negra por una corchea y su silencio queda para la mixta.
 */
const clearRhythms = (random: RandomSource): Rhythm[] =>
  shuffle([0, 1, 2, 3], random)
    .slice(0, 3)
    .map((beat) =>
      pickOne(
        CUT_ORDERS.filter((cells) => cells[beat] === EIGHTHS),
        random,
      ).flat(),
    );

/** Los que se escriben al dictado: ninguno empieza callando. */
const DICTATIONS: Record<string, readonly Rhythm[]> = {
  '3/4': arrangements([QUARTER, EIGHTHS, REST])
    .filter(([first]) => first !== REST)
    .map((cells) => cells.flat()),
  '4/4': arrangements([QUARTER, EIGHTHS, CUT, REST])
    .filter(([first]) => first !== REST)
    .map((cells) => cells.flat()),
};

function dictation(position: number, meter: Meter, random: RandomSource): FillBarExercise {
  const label = meterLabel(meter);
  const written = pickOne(DICTATIONS[label], random);
  return {
    position,
    mechanic: 'fill-bar',
    prompt: `Escucha y escribe el ritmo en este compás de ${label}`,
    explanation: `Sonó: ${listNames(written)}.`,
    capacity: barUnitsOf(meter),
    given: written.slice(0, 1),
    palette: [H, Q, E, RQ, RE],
    rule: { kind: 'dictation', figures: written },
    example: written,
    meter,
  };
}

// ---------------------------------------------------------------------------
// Tocar y callar
// ---------------------------------------------------------------------------

/** Más despacio que en Compases: hay que leer mientras se toca. */
const TAP_BPMS = [76, 80, 84] as const;

const ONE_REST: readonly Rhythm[] = [
  [Q, Q, Q, RQ],
  [Q, Q, RQ, Q],
  [Q, RQ, Q, Q],
];
const TWO_RESTS: readonly Rhythm[] = [
  [Q, RQ, Q, RQ],
  [Q, Q, RQ, RQ],
  [Q, RQ, RQ, Q],
];
const THREE_BEATS: readonly Rhythm[] = [
  [Q, Q, RQ],
  [Q, RQ, Q],
];

/** Tocar el compás dos veces seguidas: una sola no obliga a contar sus silencios. */
function tapPattern(
  position: number,
  meter: Meter,
  written: Rhythm,
  follow: boolean,
  random: RandomSource,
): TapExercise {
  return {
    position,
    mechanic: 'tap',
    prompt: 'Toca TAP en las negras y calla en los silencios',
    explanation: 'El silencio también dura un pulso: cuéntalo sin tocar.',
    bpm: pickOne(TAP_BPMS, random),
    taps: 2 * written.filter((id) => !isRestId(id)).length,
    pattern: { meter, written, follow },
  };
}

// ---------------------------------------------------------------------------
// Las lecciones
// ---------------------------------------------------------------------------

/** Lección 1: silencios de redonda, blanca y negra, siempre en 4/4. */
function longRests(random: RandomSource): LessonExercise[] {
  // Los que más se confunden: el mismo rectángulo, colgado o sentado.
  const [named, found] = shuffle<FigureId>(['whole', H], random);
  return [
    findRest(1, Q, LONG, random),
    nameRest(2, named, LONG, random),
    findRest(3, found, LONG, random),
    matchDuration(4, pickOne(LONG, random), 'rest', LONG, random),
    whichHasRest(5, pickOne(LONG_CONTRASTS, random), random),
    whichBeat(6, FOUR_FOUR, pickOne([2, 3, 4], random)),
    silence(7, FOUR_FOUR, FOUR_QUARTERS, { beats: 1, offbeats: 0 }, random),
    tapPattern(8, FOUR_FOUR, pickOne(ONE_REST, random), true, random),
    missingRest(9, pickOne(LONG_GAPS, random), LONG, random),
    fillWithRests(10, FOUR_FOUR, [H, Q], [Q, RQ, H]),
    patternByEar(11, LONG_RHYTHMS, random),
    silence(12, FOUR_FOUR, FOUR_QUARTERS, { beats: 2, offbeats: 0 }, random),
  ];
}

/** Lección 2: silencios de corchea y semicorchea, y también el 3/4. */
function shortRests(random: RandomSource): LessonExercise[] {
  const [first, second] = shuffle<FigureId>([E, S], random);
  const [tapMeter, tapRhythms] = pickOne(
    [
      [FOUR_FOUR, TWO_RESTS],
      [THREE_FOUR, THREE_BEATS],
    ] as const,
    random,
  );
  return [
    findRest(1, E, SHORT, random),
    nameRest(2, pickOne<FigureId>([E, S], random), SHORT, random),
    matchDuration(3, first, 'rest', SHORT, random),
    matchDuration(4, second, 'figure', SHORT, random),
    orderRests(5, [H, ...SHORT], random),
    whichHasRest(6, pickOne(SHORT_CONTRASTS, random), random),
    missingRest(7, pickOne(SHORT_GAPS, random), SHORT, random),
    tapPattern(8, tapMeter, pickOne(tapRhythms, random), true, random),
    silence(9, FOUR_FOUR, pickOne(WITH_EIGHTHS, random), { beats: 0, offbeats: 1 }, random),
    fillWithRests(10, FOUR_FOUR, SHORT, [Q, RQ, E, E, Q]),
    patternByEar(11, clearRhythms(random), random),
    fillWithCount(12, THREE_FOUR, random),
  ];
}

/** Práctica mixta: todos, en 3/4 y 4/4 y con menos ayudas. */
function allRests(random: RandomSource): LessonExercise[] {
  const any = () => pickOne(ORDER, random);
  const [first, second] = shuffle(QUARTER_METERS, random);
  return [
    nameRest(1, any(), ORDER, random),
    matchDuration(2, any(), random() < 0.5 ? 'rest' : 'figure', ORDER, random),
    orderRests(3, ORDER, random),
    wellFilled(4, first, random),
    whichBeat(5, second, pickOne(second === THREE_FOUR ? [1, 2, 3] : [1, 2, 3, 4], random)),
    tapPattern(
      6,
      first,
      pickOne(first === THREE_FOUR ? THREE_BEATS : [...ONE_REST, ...TWO_RESTS], random),
      false,
      random,
    ),
    missingRest(7, pickOne(GAPS_WITH_RESTS, random), ORDER, random),
    patternByEar(8, LONG_RHYTHMS, random),
    silence(9, FOUR_FOUR, pickOne(WITH_EIGHTHS, random), { beats: 1, offbeats: 1 }, random),
    placeBar(10, second, random),
    fillWithCount(11, first, random),
    patternByEar(12, CUT_RHYTHMS, random),
    dictation(13, THREE_FOUR, random),
    dictation(14, FOUR_FOUR, random),
  ];
}

export function generateRestsPractice(set: PracticeSetId, random: RandomSource): LessonExercise[] {
  switch (set) {
    case 'lesson1':
      return longRests(random);
    case 'lesson2':
      return shortRests(random);
    // Sin lección 3: aquí no se pide (`practiceSets`).
    case 'lesson3':
    case 'mixed':
      return allRests(random);
  }
}
