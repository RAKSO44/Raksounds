import { RandomSource } from '../ear-training';
import {
  barUnitsOf,
  FigureId,
  FOUR_FOUR,
  Meter,
  meterLabel,
  METERS,
  Prolongation,
  QUARTER_UNITS,
  sounds,
  WrittenId,
  writtenGroups,
  writtenItem,
  writtenName,
  writtenUnits,
} from '../rhythm';
import {
  ChoiceExercise,
  ClipChoiceExercise,
  FillBarExercise,
  LessonExercise,
  LessonOption,
  patternSlots,
  patternSounds,
  TapExercise,
  tiedFigures,
  TieExercise,
} from './exercise';
import { meterClip } from './meterTheory';
import { PracticeSetId } from './practiceSets';
import { pickOne, shuffle } from './random';

/**
 * Práctica del Módulo 6 (prolongaciones). Todo ejercicio entrena una de las
 * tres cosas que fallan al leer una nota prolongada: sostenerla ENTERA, no
 * VOLVER A TOCARLA y ENTRAR A TIEMPO después. Reconocer el signo no se practica
 * suelto: hace falta para todo lo demás. El porqué y las fuentes, en
 * `docs/roadmap/etapa-1/modulo-6.md`.
 *
 * Reglas:
 * - Un ritmo prolongado se toca primero SIN la prolongación y luego con ella.
 * - La negra con puntillo va siempre en un pulso y ANTES de su corchea: al
 *   revés es una síncopa, y tiene su módulo. El saltillo también.
 * - Ninguna ligadura cruza la barra de compás: la teoría aún no lo enseña.
 */

const THREE_FOUR: Meter = METERS[0];

type Rhythm = readonly WrittenId[];

const H = 'half';
const Q = 'quarter';
const E = 'eighth';
/** Con puntillo. */
const HD = 'half.';
const QD = 'quarter.';
/** Ligada a la siguiente. */
const HT = 'half~';
const QT = 'quarter~';
/** Lo que falta al final cuando alguien se adelanta. */
const REST_Q = 'rest:quarter';
const REST_E = 'rest:eighth';

const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);
const listNames = (written: Rhythm) => writtenGroups(written).join(', ');
const unitsOf = (written: Rhythm) => written.reduce((sum, id) => sum + writtenUnits(id), 0);
const soundsOf = (written: Rhythm) => sounds(written.map(writtenItem));

const writtenOption = (written: Rhythm): LessonOption => ({
  id: written.join('-'),
  label: capitalize(listNames(written)),
  notation: { kind: 'figures', figures: written },
});

/** En pulsos (la negra vale uno): "1", "1 y medio", "3". */
function beatsText(units: number): string {
  return `${Math.floor(units / QUARTER_UNITS)}${units % QUARTER_UNITS === 0 ? '' : ' y medio'}`;
}

/** "1 pulso", "3 pulsos", "1 pulso y medio". */
function pulsesText(units: number): string {
  const whole = Math.floor(units / QUARTER_UNITS);
  return `${whole} pulso${whole === 1 ? '' : 's'}${units % QUARTER_UNITS === 0 ? '' : ' y medio'}`;
}

// ---------------------------------------------------------------------------
// Los ritmos, con los dos errores de siempre
// ---------------------------------------------------------------------------

interface Prolonged {
  readonly meter: Meter;
  readonly written: Rhythm;
  /** Sin contar la prolongación: la siguiente entra antes y al final sobra tiempo. */
  readonly short: Rhythm;
  /** Volviendo a tocar lo que se prolonga. */
  readonly twice: Rhythm;
}

const prolonged = (meter: Meter, written: Rhythm, short: Rhythm, twice: Rhythm): Prolonged => ({
  meter,
  written,
  short,
  twice,
});

/** Todo cae en un pulso. */
const LONG_DOTS: readonly Prolonged[] = [prolonged(FOUR_FOUR, [HD, Q], [H, Q, REST_Q], [H, Q, Q])];
/** La corchea entra a mitad de un pulso. */
const SHORT_DOTS: readonly Prolonged[] = [
  prolonged(FOUR_FOUR, [QD, E, H], [Q, E, H, REST_E], [Q, E, E, H]),
  prolonged(FOUR_FOUR, [H, QD, E], [H, Q, E, REST_E], [H, Q, E, E]),
  prolonged(THREE_FOUR, [QD, E, Q], [Q, E, Q, REST_E], [Q, E, E, Q]),
];
const LONG_TIES: readonly Prolonged[] = [
  prolonged(FOUR_FOUR, [HT, Q, Q], [H, Q, REST_Q], [H, Q, Q]),
  prolonged(FOUR_FOUR, [QT, Q, Q, Q], [Q, Q, Q, REST_Q], [Q, Q, Q, Q]),
  prolonged(THREE_FOUR, [QT, Q, Q], [Q, Q, REST_Q], [Q, Q, Q]),
];
const SHORT_TIES: readonly Prolonged[] = [
  prolonged(FOUR_FOUR, [HT, E, E, Q], [H, E, Q, REST_E], [H, E, E, Q]),
  prolonged(FOUR_FOUR, [QT, E, E, H], [Q, E, H, REST_E], [Q, E, E, H]),
];

/** Los que empiezan por la nota prolongada. */
const firstProlonged = (rhythms: readonly Prolonged[]) =>
  rhythms.filter(({ written }) => written[0].endsWith('.') || written[0].endsWith('~'));

// ---------------------------------------------------------------------------
// Oír la nota entera
// ---------------------------------------------------------------------------

const LETTERS = ['A', 'B', 'C'] as const;

const heard = (meter: Meter, written: Rhythm) => meterClip(meter, written, { countIn: true });

/** Se ve el compás; de las tres versiones, dos cometen los errores de siempre. */
function whoPlaysIt(
  position: number,
  { meter, written, short, twice }: Prolonged,
  random: RandomSource,
): ClipChoiceExercise {
  const versions = [
    { played: written, reveal: 'Bien' },
    { played: short, reveal: 'Se cortó' },
    { played: twice, reveal: 'Repitió' },
  ];
  return {
    position,
    mechanic: 'clip-choice',
    prompt: '¿Quién toca bien este compás?',
    explanation: `Era: ${listNames(written)}. Lo que se prolonga se toca una sola vez y dura entero.`,
    written: { meter, figures: written },
    options: shuffle(versions, random).map(({ played, reveal }, index) => ({
      id: played.join('-'),
      label: LETTERS[index],
      clip: heard(meter, played),
      reveal,
    })),
    answer: written.join('-'),
  };
}

interface Heard {
  readonly meter: Meter;
  /** El prolongado, el mismo volviendo a tocar, y el que lo empareja en pulsos. */
  readonly bars: readonly [Rhythm, Rhythm, Rhythm];
}

const DOTS_HEARD: readonly Heard[] = [
  {
    meter: FOUR_FOUR,
    bars: [
      [QD, E, H],
      [Q, E, E, H],
      [Q, Q, H],
    ],
  },
  {
    meter: FOUR_FOUR,
    bars: [
      [H, QD, E],
      [H, Q, E, E],
      [H, Q, Q],
    ],
  },
  {
    meter: THREE_FOUR,
    bars: [
      [QD, E, Q],
      [Q, E, E, Q],
      [Q, Q, Q],
    ],
  },
];
const TIES_HEARD: readonly Heard[] = [
  {
    meter: FOUR_FOUR,
    bars: [
      [HT, E, E, Q],
      [H, E, E, Q],
      [H, Q, Q],
    ],
  },
  {
    meter: FOUR_FOUR,
    bars: [
      [QT, E, E, H],
      [Q, E, E, H],
      [Q, Q, H],
    ],
  },
];

/**
 * Suena uno de tres compases que solo cambian en la prolongación. Las opciones
 * son los compases escritos y no frases sobre lo que pasó: "duró 1 pulso" y "se
 * tocó dos veces" podían ser verdad a la vez; de dos compases, solo suena uno.
 */
function whichSounds(
  position: number,
  options: readonly Heard[],
  random: RandomSource,
): ChoiceExercise {
  const { meter, bars } = pickOne(options, random);
  const played = pickOne(bars, random);
  return {
    position,
    mechanic: 'choice',
    prompt: `¿Cuál de estos compases de ${meterLabel(meter)} suena?`,
    explanation: `Sonó: ${listNames(played)}.`,
    stimulus: { kind: 'clips', clips: [{ name: 'El compás', clip: heard(meter, played) }] },
    options: shuffle(bars, random).map(writtenOption),
    answer: played.join('-'),
    mutedOptions: true,
    meter,
  };
}

interface TieQuestion {
  readonly figures: readonly FigureId[];
  readonly answer: readonly number[];
}

const FOUR_QUARTERS: readonly FigureId[] = [Q, Q, Q, Q];
/** La del medio es la de la teoría: la única nota que aquí cruza el tercer pulso. */
const ONE_TIE: readonly TieQuestion[] = [0, 1, 2].map((index) => ({
  figures: FOUR_QUARTERS,
  answer: [index],
}));
const WITH_EIGHTHS: readonly TieQuestion[] = [
  { figures: [Q, E, E, Q, E, E], answer: [0] },
  { figures: [Q, E, E, Q, E, E], answer: [3] },
  { figures: [H, E, E, Q], answer: [0] },
  { figures: [H, Q, E, E], answer: [1] },
];
const TWO_TIES: readonly TieQuestion[] = [
  { figures: FOUR_QUARTERS, answer: [0, 2] },
  { figures: [Q, E, E, Q, E, E], answer: [0, 3] },
  { figures: [Q, E, E, Q, Q], answer: [0, 3] },
];

function tieByEar(
  position: number,
  questions: readonly TieQuestion[],
  random: RandomSource,
): TieExercise {
  const { figures, answer } = pickOne(questions, random);
  return {
    position,
    mechanic: 'tie',
    prompt: 'Escucha y liga las notas que suenan como una sola',
    explanation: `Sonó: ${listNames(tiedFigures(figures, answer))}.`,
    meter: FOUR_FOUR,
    figures,
    answer,
  };
}

// ---------------------------------------------------------------------------
// Contar por dentro
// ---------------------------------------------------------------------------

/** Medio pulso: lo que dura una corchea. */
const SLOT_UNITS = QUARTER_UNITS / 2;

/** "Justo en el pulso 2", "Entre el pulso 2 y el 3": un momento del compás, en palabras. */
function momentText(slot: number): string {
  const beat = Math.floor(slot / 2) + 1;
  return slot % 2 === 0 ? `Justo en el pulso ${beat}` : `Entre el pulso ${beat} y el ${beat + 1}`;
}

/**
 * Cuándo entra la nota que sigue a la prolongada: lo que de verdad hay que saber
 * para tocarla. Va pintada, para que no haya duda de por cuál se pregunta.
 */
function whenNext(position: number, { meter, written }: Prolonged): ChoiceExercise {
  const [first, second] = soundsOf(written);
  const right = second.start / SLOT_UNITS;
  // Donde entraría sin contar la prolongación, y el momento vecino que queda.
  const ignored = writtenUnits(writtenItem(written[0]).figure) / SLOT_UNITS;
  const near = right - 1 === ignored ? right + 1 : right - 1;
  const at = written.findIndex((_, index) => unitsOf(written.slice(0, index)) === second.start);
  return {
    position,
    mechanic: 'choice',
    prompt: '¿En qué momento se toca la nota azul?',
    explanation: `Lo de antes dura ${pulsesText(first.units)}: la azul entra ${momentText(right).toLowerCase()}.`,
    stimulus: { kind: 'bar', meter, figures: written, highlight: [at] },
    options: [ignored, right, near]
      .sort((a, b) => a - b)
      .map((slot) => ({ id: String(slot), label: momentText(slot) })),
    answer: String(right),
  };
}

const DOTTED_BEATS: readonly { figure: FigureId; others: readonly [number, number] }[] = [
  { figure: H, others: [8, 16] },
  { figure: Q, others: [4, 8] },
];

function howManyBeats(position: number, random: RandomSource): ChoiceExercise {
  const { figure, others } = pickOne(DOTTED_BEATS, random);
  const dotted: WrittenId = `${figure}.`;
  const total = writtenUnits(dotted);
  return {
    position,
    mechanic: 'choice',
    prompt: 'Si la negra vale un pulso, ¿cuántos dura esta figura?',
    explanation: `La ${writtenName(figure)} dura ${pulsesText(writtenUnits(figure))} y el puntillo le suma la mitad: ${pulsesText(total)}.`,
    stimulus: { kind: 'notation', notation: { kind: 'figures', figures: [dotted] }, muted: false },
    options: [total, ...others]
      .sort((a, b) => a - b)
      .map((units) => ({ id: String(units), label: beatsText(units) })),
    answer: String(total),
  };
}

interface Match {
  readonly shown: Rhythm;
  readonly answer: Rhythm;
  readonly others: readonly [Rhythm, Rhythm];
}

/** Tres corcheas: lo que se cuenta por dentro mientras suena. */
const INSIDE_QUARTER: readonly Match[] = [
  {
    shown: [QD],
    answer: [E, E, E],
    others: [
      [E, E],
      [E, E, E, E],
    ],
  },
  {
    shown: [QD],
    answer: [Q, E],
    others: [
      [Q, Q],
      [E, E],
    ],
  },
];

function sameLength(position: number, random: RandomSource): ChoiceExercise {
  const { shown, answer, others } = pickOne(INSIDE_QUARTER, random);
  return {
    position,
    mechanic: 'choice',
    prompt: '¿Qué dura exactamente lo mismo que esta figura?',
    explanation: `La ${listNames(shown)} dura ${pulsesText(unitsOf(shown))}, lo mismo que ${listNames(answer)}.`,
    stimulus: { kind: 'notation', notation: { kind: 'figures', figures: shown }, muted: false },
    options: shuffle([answer, ...others], random).map(writtenOption),
    answer: answer.join('-'),
  };
}

const COUNTED: readonly Rhythm[] = [
  [QT, Q, Q],
  [HT, Q, Q],
  [H, QT, Q],
  [QT, Q, Q, Q],
];

/** La ligada no se vuelve a tocar. */
function howManySounds(position: number, random: RandomSource): ChoiceExercise {
  const written = pickOne(COUNTED, random);
  return {
    position,
    mechanic: 'choice',
    prompt: '¿Cuántas veces tocas aquí?',
    explanation: 'La nota ligada no se vuelve a tocar: solo alarga a la anterior.',
    stimulus: { kind: 'notation', notation: { kind: 'figures', figures: written }, muted: true },
    options: [1, 2, 3, 4].map((count) => ({ id: String(count), label: String(count) })),
    answer: String(soundsOf(written).length),
  };
}

// ---------------------------------------------------------------------------
// Tocar: primero sin la prolongación, luego con ella
// ---------------------------------------------------------------------------

const TAP_BPMS = [76, 80, 84] as const;
/** Con corcheas, más despacio: hay que llegar a sentir la mitad del pulso. */
const SLOW_TAP_BPMS = [60, 63, 66] as const;

interface TapStep {
  readonly prompt: string;
  readonly explanation: string;
}

const tapPlain = (without: string): TapStep => ({
  prompt: `Primero sin ${without}: toca cada nota con TAP`,
  explanation: 'Cada nota se toca una vez. Cuenta en voz alta para no correr.',
});
const TAP_DOTTED: TapStep = {
  prompt: 'Ahora con el puntillo: toca donde empieza cada sonido',
  explanation: 'Donde antes tocabas, ahora sigue sonando: cuéntalo sin tocar.',
};
const TAP_TIED: TapStep = {
  prompt: 'Ahora con la ligadura: toca donde empieza cada sonido',
  explanation: 'La nota ligada se cuenta, pero no se toca.',
};
const TAP_ALONE: TapStep = {
  prompt: 'Toca TAP donde empieza cada sonido y deja que dure',
  explanation: 'Lo que se prolonga no se vuelve a tocar: cuenta sus pulsos.',
};

function tapRhythm(
  position: number,
  meter: Meter,
  written: Rhythm,
  { prompt, explanation }: TapStep,
  follow: boolean,
  random: RandomSource,
): TapExercise {
  const pattern = { meter, written, follow };
  return {
    position,
    mechanic: 'tap',
    prompt,
    explanation,
    bpm: pickOne(patternSlots(pattern) === 1 ? TAP_BPMS : SLOW_TAP_BPMS, random),
    taps: 2 * patternSounds(pattern).filter(Boolean).length,
    pattern,
  };
}

/** Dos ejercicios seguidos con el mismo ritmo: sin la prolongación y con ella. */
function tapPair(
  position: number,
  { meter, twice, written }: Prolonged,
  prolongation: Prolongation,
  random: RandomSource,
): readonly TapExercise[] {
  const dot = prolongation === 'dot';
  return [
    tapRhythm(position, meter, twice, tapPlain(dot ? 'puntillo' : 'ligadura'), true, random),
    tapRhythm(position + 1, meter, written, dot ? TAP_DOTTED : TAP_TIED, true, random),
  ];
}

// ---------------------------------------------------------------------------
// ¿Puntillo o ligadura?
// ---------------------------------------------------------------------------

/** El mismo ritmo, escrito con puntillo y con ligadura. */
const SAME_SOUND: readonly Match[] = [
  {
    shown: [HT, Q, Q],
    answer: [HD, Q],
    others: [
      [H, Q, Q],
      [H, H],
    ],
  },
  {
    shown: [QT, E, E, H],
    answer: [QD, E, H],
    others: [
      [Q, E, E, H],
      [Q, Q, H],
    ],
  },
  {
    shown: [HD, Q],
    answer: [HT, Q, Q],
    others: [
      [H, QT, Q],
      [H, Q, Q],
    ],
  },
];

function sameSound(position: number, random: RandomSource): ChoiceExercise {
  const { shown, answer, others } = pickOne(SAME_SOUND, random);
  return {
    position,
    mechanic: 'choice',
    prompt: '¿Cuál suena igual que esto?',
    explanation: `Se escriben distinto, pero suenan igual: ${listNames(answer)}.`,
    stimulus: { kind: 'notation', notation: { kind: 'figures', figures: shown }, muted: false },
    options: shuffle([answer, ...others], random).map(writtenOption),
    answer: answer.join('-'),
    // Compararlas de oído lo resolvería sin leerlas.
    mutedOptions: true,
  };
}

/** Dos pulsos y medio: ninguna figura los escribe sola, ni con puntillo (ni con doble). */
const ONLY_TIED: Rhythm = [HT, E];
const ALSO_ALONE: readonly Rhythm[] = [
  [HT, Q],
  [QT, Q],
  [QT, E],
  [HT, H],
];

function onlyWithTie(position: number, random: RandomSource): ChoiceExercise {
  const answer = ONLY_TIED;
  const others = shuffle(ALSO_ALONE, random).slice(0, 2);
  return {
    position,
    mechanic: 'choice',
    prompt: '¿Cuál no se puede escribir con una sola figura, ni siquiera con puntillo?',
    explanation: `Dura ${pulsesText(unitsOf(answer))}: ninguna figura dura eso, ni con puntillo.`,
    stimulus: null,
    options: shuffle([answer, ...others], random).map(writtenOption),
    answer: answer.join('-'),
  };
}

// ---------------------------------------------------------------------------
// Escribir lo que se oye
// ---------------------------------------------------------------------------

const PALETTE: readonly FigureId[] = [H, Q, E];

/** Vale escribirlo con puntillo o con ligadura: suenan igual. */
function dictation(
  position: number,
  { meter, written }: Prolonged,
  tools: readonly Prolongation[],
): FillBarExercise {
  return {
    position,
    mechanic: 'fill-bar',
    prompt: `Escucha y escribe el ritmo en este compás de ${meterLabel(meter)}`,
    explanation: `Sonó: ${listNames(written)}.`,
    capacity: barUnitsOf(meter),
    given: [],
    palette: PALETTE,
    tools,
    rule: { kind: 'dictation', figures: written },
    example: written,
    meter,
  };
}

// ---------------------------------------------------------------------------
// Las lecciones
// ---------------------------------------------------------------------------

/** Lección 1: el puntillo. Primero la blanca (todo en pulsos), luego la negra (a mitad de pulso). */
function dots(random: RandomSource): LessonExercise[] {
  const [first, second] = shuffle(SHORT_DOTS, random);
  return [
    howManyBeats(1, random),
    whoPlaysIt(2, pickOne(LONG_DOTS, random), random),
    whenNext(3, pickOne(LONG_DOTS, random)),
    ...tapPair(4, pickOne(LONG_DOTS, random), 'dot', random),
    sameLength(6, random),
    whenNext(7, pickOne(firstProlonged(SHORT_DOTS), random)),
    ...tapPair(8, first, 'dot', random),
    whoPlaysIt(10, second, random),
    whichSounds(11, DOTS_HEARD, random),
    dictation(12, pickOne(SHORT_DOTS, random), ['dot']),
  ];
}

/** Lección 2: la ligadura, y cuándo hace falta en vez del puntillo. */
function ties(random: RandomSource): LessonExercise[] {
  return [
    howManySounds(1, random),
    whoPlaysIt(2, pickOne(LONG_TIES, random), random),
    tieByEar(3, ONE_TIE, random),
    ...tapPair(4, pickOne(LONG_TIES, random), 'tie', random),
    whenNext(6, pickOne(SHORT_TIES, random)),
    ...tapPair(7, pickOne(SHORT_TIES, random), 'tie', random),
    tieByEar(9, WITH_EIGHTHS, random),
    sameSound(10, random),
    onlyWithTie(11, random),
    dictation(12, pickOne(SHORT_TIES, random), ['tie']),
  ];
}

/** Práctica mixta: los dos, sin guía al tocar y sin saber cuál toca. */
function allProlongations(random: RandomSource): LessonExercise[] {
  const dot = pickOne(SHORT_DOTS, random);
  const tie = pickOne(SHORT_TIES, random);
  return [
    whichSounds(1, DOTS_HEARD, random),
    whenNext(2, pickOne([...LONG_TIES, ...SHORT_TIES, ...firstProlonged(SHORT_DOTS)], random)),
    tapRhythm(3, dot.meter, dot.written, TAP_ALONE, false, random),
    sameSound(4, random),
    whichSounds(5, TIES_HEARD, random),
    tieByEar(6, TWO_TIES, random),
    tapRhythm(7, tie.meter, tie.written, TAP_ALONE, false, random),
    whoPlaysIt(8, pickOne([...SHORT_DOTS, ...SHORT_TIES], random), random),
    dictation(9, pickOne(SHORT_DOTS, random), ['dot', 'tie']),
    dictation(10, pickOne(SHORT_TIES, random), ['dot', 'tie']),
  ];
}

export function generateProlongationsPractice(
  set: PracticeSetId,
  random: RandomSource,
): LessonExercise[] {
  switch (set) {
    case 'lesson1':
      return dots(random);
    case 'lesson2':
      return ties(random);
    // Sin lección 3: aquí no se pide (`practiceSets`).
    case 'lesson3':
    case 'mixed':
      return allProlongations(random);
  }
}
