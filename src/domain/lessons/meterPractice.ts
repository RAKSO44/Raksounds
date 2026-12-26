import { pickOne, randomInt, RandomSource, shuffle } from '../random';
import {
  barUnitsOf,
  beatCount,
  beatUnitsOf,
  figureById,
  FigureId,
  FOUR_FOUR,
  Meter,
  meterLabel,
  meterReading,
  METERS,
  numberWord,
  QUARTER_METERS,
  rhythmUnits,
  SIX_EIGHT,
  THREE_FOUR,
  writtenName,
} from '../rhythm';
import { Clip } from './clip';
import {
  ChoiceExercise,
  ClipChoiceExercise,
  FillBarExercise,
  FillRule,
  LessonExercise,
  LessonOption,
  PlaceBarsExercise,
  Stimulus,
  TapAccents,
  TapExercise,
} from './exercise';
import { evenPulseClip } from './meterTheory';
import { TAPS_PER_EXERCISE } from './pulsePractice';
import { numberOption, OPTION_LETTERS, writtenOption } from './practiceParts';
import { PracticeSetId } from './practiceSets';

/**
 * Práctica de los dos módulos de compases, con las mismas piezas:
 * - Compases y métrica: el compás como grupo de 3 o 4 pulsos, sin ningún
 *   indicador escrito (lección 1), y el indicador, en 3/4 y 4/4 (lección 2).
 * - El compás de 6/8, varios módulos después: el pulso pasa a ser la corchea.
 *   Su práctica mixta junta los tres compases.
 *
 * Reglas (ver `docs/roadmap/etapa-1/modulo-4.md`):
 * - 3/4 y 6/8 solo se comparan DE OÍDO: duran lo mismo y, con figuras
 *   sueltas, lo escrito vale para los dos.
 * - Nada de 2/4 ni de grupos de 2 como opción: por su semifuerte, un 4 se
 *   puede oír como dos grupos de 2.
 * - Figuras hasta la corchea: lo que se practica es el compás.
 * - Desde que se enseña el indicador, todo compás dice cuál es, escrito delante
 *   o en el enunciado, salvo que reconocerlo sea el ejercicio.
 */

/** "3 negras", "6 corcheas": lo que cabe en un compás. */
const contentOf = (meter: Meter) => `${meter.beats} ${writtenName(meter.beatFigure)}s`;

const meterOption = (meter: Meter): LessonOption => ({
  id: meterLabel(meter),
  label: meterLabel(meter),
});

// ---------------------------------------------------------------------------
// Ritmos de un compás
// ---------------------------------------------------------------------------

type Rhythm = readonly FigureId[];

const Q = 'quarter';
const E = 'eighth';
const H = 'half';

/**
 * Compases que se pueden seguir contando: en 3/4 y 4/4 las corcheas van de a
 * dos dentro de un pulso y en 6/8 cada mitad (1-2-3 y 4-5-6) se llena sola.
 */
const RHYTHMS: Record<string, readonly Rhythm[]> = {
  '3/4': [
    [H, Q],
    [Q, H],
    [H, E, E],
    [E, E, H],
    [Q, Q, E, E],
    [Q, E, E, Q],
    [E, E, Q, Q],
  ],
  '4/4': [
    [H, Q, Q],
    [Q, Q, H],
    [H, Q, E, E],
    [H, E, E, Q],
    [Q, E, E, H],
    [E, E, Q, H],
    [Q, Q, E, E, Q],
    [Q, E, E, Q, Q],
  ],
  '6/8': [
    [Q, E, Q, E],
    [Q, E, E, E, E],
    [E, E, E, Q, E],
  ],
};

/** Compases mal llenos: uno al que le falta un pulso o dos y otro al que le sobran. */
const WRONG_RHYTHMS: Record<string, { short: readonly Rhythm[]; long: readonly Rhythm[] }> = {
  '3/4': {
    short: [
      [Q, Q],
      [Q, E, E],
      [E, E, Q],
    ],
    long: [
      [H, Q, Q],
      [H, H],
      [Q, Q, H],
    ],
  },
  '4/4': {
    short: [
      [H, Q],
      [Q, Q, Q],
      [Q, H],
    ],
    long: [
      [H, H, Q],
      [H, Q, H],
      [Q, H, H],
    ],
  },
  '6/8': {
    short: [
      [Q, E, Q],
      [E, E, E, Q],
      [Q, E, E, E],
    ],
    long: [
      [Q, E, Q, E, E],
      [E, E, E, Q, Q],
      [Q, E, Q, Q],
    ],
  },
};

/** Con negras y blancas nada más: una línea de dos compases se lee sin amontonarse. */
const PLAIN_RHYTHMS: Record<string, readonly Rhythm[]> = {
  '3/4': [
    [H, Q],
    [Q, H],
    [Q, Q, Q],
  ],
  '4/4': [
    [H, H],
    [H, Q, Q],
    [Q, Q, H],
    [Q, Q, Q, Q],
  ],
};

const rhythmsOf = (meter: Meter) => RHYTHMS[meterLabel(meter)];

/** Todas las formas de poner `bars` compases distintos seguidos. */
function sequences(rhythms: readonly Rhythm[], bars: number): FigureId[][] {
  if (bars === 0) return [[]];
  return rhythms.flatMap((first) =>
    sequences(
      rhythms.filter((rhythm) => rhythm !== first),
      bars - 1,
    ).map((rest) => [...first, ...rest]),
  );
}

/** `bars` compases distintos seguidos, con no más de `maxFigures` figuras en total. */
function phrase(
  rhythms: readonly Rhythm[],
  bars: number,
  random: RandomSource,
  maxFigures = Infinity,
): FigureId[] {
  const fitting = sequences(rhythms, bars).filter((figures) => figures.length <= maxFigures);
  return pickOne(fitting, random);
}

// ---------------------------------------------------------------------------
// Ver y contar
// ---------------------------------------------------------------------------

function beatsPerBar(position: number, meter: Meter): ChoiceExercise {
  return {
    position,
    skill: 'CompasContarPulso',
    mechanic: 'choice',
    prompt: '¿Cuántos pulsos tiene cada compás?',
    explanation: `De una barra a la siguiente hay ${numberWord(meter.beats)} pulsos.`,
    stimulus: { kind: 'pulses', meter, bars: 2, braces: true, count: false },
    options: [3, 4, 5].map(numberOption),
    answer: String(meter.beats),
  };
}

function howManyBars(position: number, meter: Meter, bars: number): ChoiceExercise {
  return {
    position,
    skill: 'CompasContar',
    mechanic: 'choice',
    prompt: '¿Cuántos compases hay?',
    explanation: `Hay ${numberWord(bars)}: cada barra separa un compás del siguiente.`,
    stimulus: { kind: 'pulses', meter, bars, braces: false, count: false },
    options: [2, 3, 4].map(numberOption),
    answer: String(bars),
  };
}

function missingCount(
  position: number,
  meter: Meter,
  showSignature: boolean,
  random: RandomSource,
): ChoiceExercise {
  // Nunca el primer pulso de todos: antes tiene que haber algo que seguir.
  const hiddenBeat = randomInt(1, 2 * meter.beats - 1, random);
  const count = beatCount(meter, hiddenBeat);
  // Tras la barra, el error es seguir de largo en vez de volver a 1.
  const wrong = count === 1 ? [meter.beats, meter.beats + 1] : [count - 1, count + 1];
  return {
    position,
    skill: 'CompasCuenta',
    mechanic: 'choice',
    prompt: '¿Qué número falta en la cuenta?',
    explanation:
      count === 1
        ? 'Después de cada barra, la cuenta vuelve a 1.'
        : `Va el ${count}: la cuenta solo vuelve a 1 después de una barra.`,
    stimulus: {
      kind: 'pulses',
      meter,
      bars: 2,
      braces: false,
      count: true,
      hiddenBeat,
      showSignature,
    },
    options: [count, ...wrong].sort((a, b) => a - b).map(numberOption),
    answer: String(count),
  };
}

function semiStrongBeat(position: number): ChoiceExercise {
  return {
    position,
    skill: 'CompasSemifuerte',
    mechanic: 'choice',
    prompt: 'En 6/8, el pulso 1 es el fuerte. ¿Cuál es el semifuerte?',
    explanation: 'El 4: parte el compás por la mitad (1, 2, 3 y 4, 5, 6).',
    stimulus: {
      kind: 'pulses',
      meter: SIX_EIGHT,
      bars: 2,
      braces: false,
      count: true,
      flat: true,
      showSignature: true,
    },
    options: [2, 3, 4, 5].map(numberOption),
    answer: '4',
  };
}

// ---------------------------------------------------------------------------
// Leer el indicador
// ---------------------------------------------------------------------------

/** Opciones que confunden el número de arriba con el de abajo. */
const BEATS_OPTIONS: Record<string, readonly number[]> = {
  '3/4': [3, 4, 7],
  '4/4': [3, 4, 8],
  '6/8': [3, 6, 8],
};

function beatsInMeter(position: number, meter: Meter): ChoiceExercise {
  const label = meterLabel(meter);
  return {
    position,
    skill: 'IndicadorPulso',
    mechanic: 'choice',
    prompt: `En ${label}, ¿cuántos pulsos tiene cada compás?`,
    explanation: `El número de arriba dice cuántos pulsos hay: ${numberWord(meter.beats)}.`,
    stimulus: null,
    options: BEATS_OPTIONS[label].map(numberOption),
    answer: String(meter.beats),
  };
}

function beatFigure(position: number, meter: Meter): ChoiceExercise {
  const options: readonly FigureId[] = [H, Q, E];
  return {
    position,
    skill: 'IndicadorFigura',
    mechanic: 'choice',
    prompt: `En ${meterLabel(meter)}, ¿qué figura vale un pulso?`,
    explanation: `El número de abajo dice qué figura vale un pulso: la ${writtenName(meter.beatFigure)}.`,
    stimulus: null,
    options: options.map((id) => writtenOption([id])),
    answer: meter.beatFigure,
    meter,
    // Al oírla sobre el pulso se contaría un golpe: hay que leer el número.
    mutedOptions: true,
  };
}

/** Los indicadores que solo cambian uno de sus dos números. */
const READING_OPTIONS: Record<string, readonly Meter[]> = {
  '3/4': [THREE_FOUR, FOUR_FOUR, { beats: 3, beatFigure: E }],
  '4/4': [THREE_FOUR, FOUR_FOUR, { beats: 4, beatFigure: E }],
};

function readMeter(position: number, meter: Meter, random: RandomSource): ChoiceExercise {
  const label = meterLabel(meter);
  return {
    position,
    skill: 'IndicadorLeer',
    mechanic: 'choice',
    prompt: `¿Cuál es "${meterReading(meter)}"?`,
    explanation: `Se lee como una fracción: ${label} es "${meterReading(meter)}".`,
    stimulus: null,
    options: shuffle(READING_OPTIONS[label], random).map(meterOption),
    answer: label,
  };
}

/** "¿Qué indicador lleva?": nunca con 6/8 entre las opciones (ver las reglas). */
function whichMeter(
  position: number,
  meter: Meter,
  figures: readonly FigureId[],
  random: RandomSource,
): ChoiceExercise {
  const label = meterLabel(meter);
  return {
    position,
    skill: 'IndicadorIdentificar',
    mechanic: 'choice',
    prompt: '¿Qué indicador de compás lleva?',
    explanation: `Cada compás dura ${contentOf(meter)}: es un ${label}.`,
    stimulus: { kind: 'score', meter, bars: 2, figures },
    options: shuffle(READING_OPTIONS[label], random).map(meterOption),
    answer: label,
  };
}

const mixedLine = (meter: Meter, random: RandomSource) =>
  phrase(PLAIN_RHYTHMS[meterLabel(meter)], 2, random);

const beatsLine = (meter: Meter) =>
  Array.from({ length: 2 * meter.beats }, (): FigureId => meter.beatFigure);

function wellFilled(position: number, meter: Meter, random: RandomSource): ChoiceExercise {
  const label = meterLabel(meter);
  const right = pickOne(rhythmsOf(meter), random);
  const { short, long } = WRONG_RHYTHMS[label];
  return {
    position,
    skill: 'CompasBienLleno',
    mechanic: 'choice',
    prompt: `¿Cuál de estos llena justo un compás de ${label}?`,
    explanation: `En un compás de ${label} cabe lo mismo que en ${contentOf(meter)}, ni más ni menos.`,
    stimulus: null,
    options: shuffle([right, pickOne(short, random), pickOne(long, random)], random).map(
      writtenOption,
    ),
    answer: right.join('-'),
    meter,
  };
}

/** Cuántos pulsos dura una figura: la misma dura distinto según qué figura sea el pulso. */
function beatsOfFigure(position: number, meter: Meter, figure: FigureId): ChoiceExercise {
  const beats = figureById(figure).units / beatUnitsOf(meter);
  const label = meterLabel(meter);
  return {
    position,
    skill: 'CompasDuracionFigura',
    mechanic: 'choice',
    prompt: `En ${label}, ¿cuántos pulsos dura la ${writtenName(figure)}?`,
    promptParts: [`En ${label}, ¿cuántos pulsos dura `, { figure }, '?'],
    explanation:
      beats === 1
        ? `En ${label} el pulso es la ${writtenName(figure)}: dura uno.`
        : `En ${label} el pulso es la ${writtenName(meter.beatFigure)}, y en una ${writtenName(figure)} caben ${numberWord(beats)}.`,
    stimulus: null,
    options: [1, 2, 4].map(numberOption),
    answer: String(beats),
  };
}

// ---------------------------------------------------------------------------
// Oído
// ---------------------------------------------------------------------------

/** Pulsos por minuto de los ejercicios de solo pulsos, iguales en todos los compases. */
const EAR_BPMS = [92, 100, 108] as const;
const FAST_BPMS = [132, 140, 148] as const;
const EAR_BARS = 3;

const listen = (clip: Clip): Stimulus => ({ kind: 'clips', clips: [{ name: 'El pulso', clip }] });

function groupByEar(
  position: number,
  meter: Meter,
  bpms: readonly number[],
  random: RandomSource,
): ChoiceExercise {
  return {
    position,
    skill: 'CompasReconocerOido',
    mechanic: 'choice',
    prompt: 'Escucha: ¿de cuántos pulsos es cada compás?',
    explanation: `El pulso fuerte vuelve cada ${numberWord(meter.beats)}.`,
    stimulus: listen(evenPulseClip(meter, EAR_BARS, pickOne(bpms, random))),
    options: QUARTER_METERS.map(({ beats }) => numberOption(beats)),
    answer: String(meter.beats),
  };
}

/**
 * Solo pulsos: el compás se reconoce por cada cuánto vuelve el fuerte. Con un
 * ritmo encima no se entendía: sus notas compiten con los acentos, que son lo
 * único que dice cuál es.
 */
function meterByEar(
  position: number,
  meters: readonly Meter[],
  bpms: readonly number[],
  random: RandomSource,
): ChoiceExercise {
  const meter = pickOne(meters, random);
  return {
    position,
    skill: 'CompasReconocerOido',
    mechanic: 'choice',
    prompt: 'Escucha y elige el compás',
    explanation: `El pulso fuerte vuelve cada ${numberWord(meter.beats)}: es un ${meterLabel(meter)}.`,
    stimulus: listen(evenPulseClip(meter, EAR_BARS, pickOne(bpms, random))),
    options: meters.map(meterOption),
    answer: meterLabel(meter),
  };
}

function whichSounds(
  position: number,
  prompt: string,
  meters: readonly Meter[],
  answer: Meter,
  revealOf: (meter: Meter) => string,
  bpms: readonly number[],
  random: RandomSource,
): ClipChoiceExercise {
  const bpm = pickOne(bpms, random);
  return {
    position,
    skill: 'CompasElegirSonido',
    mechanic: 'clip-choice',
    prompt,
    explanation: `En ese, el pulso fuerte vuelve cada ${numberWord(answer.beats)}.`,
    options: shuffle(meters, random).map((meter, index) => ({
      id: meterLabel(meter),
      label: OPTION_LETTERS[index],
      clip: evenPulseClip(meter, EAR_BARS, bpm),
      reveal: revealOf(meter),
    })),
    answer: meterLabel(answer),
  };
}

// ---------------------------------------------------------------------------
// Marcar el pulso fuerte
// ---------------------------------------------------------------------------

/**
 * Tempos del TAP. En 6/8 no puede ir más rápido: con menos de 450 ms por
 * pulso, tocar siempre un pulso tarde se confundiría con la latencia del
 * equipo, que se perdona (`TAP_RULES`).
 */
const TAP_BPMS: Record<string, readonly number[]> = {
  '3/4': [96, 104, 112],
  '4/4': [104, 112, 120],
  '6/8': [112, 120, 126],
};

function tapStrong(
  position: number,
  meter: Meter,
  { showCount, showSignature }: Pick<TapAccents, 'showCount' | 'showSignature'>,
  random: RandomSource,
): TapExercise {
  const halves = meter.beats === SIX_EIGHT.beats;
  const where = halves ? 'en el 1 y en el 4' : 'solo en el pulso fuerte';
  return {
    position,
    skill: 'CompasTocarPulsoFuerte',
    mechanic: 'tap',
    prompt: showSignature ? `En ${meterLabel(meter)}, toca TAP ${where}` : `Toca TAP ${where}`,
    explanation: halves
      ? 'El fuerte es el 1 y el semifuerte, el 4: un toque cada tres pulsos.'
      : `El fuerte es el 1 de cada compás: un toque cada ${numberWord(meter.beats)} pulsos.`,
    bpm: pickOne(TAP_BPMS[meterLabel(meter)], random),
    taps: TAPS_PER_EXERCISE,
    accents: { meter, every: halves ? meter.beats / 2 : meter.beats, showCount, showSignature },
  };
}

// ---------------------------------------------------------------------------
// Poner las barras
// ---------------------------------------------------------------------------

/** Con más, cada sitio donde poner una barra sería demasiado angosto para el dedo. */
export const MAX_PLACE_ITEMS = 9;

const barLinesOf = (meter: Meter, bars: number) =>
  Array.from({ length: bars - 1 }, (_, bar) => (bar + 1) * barUnitsOf(meter));

/** Los compases de solo pulsos que caben: tres de 3, dos de 4. */
const pulseBars = (meter: Meter) => Math.floor(MAX_PLACE_ITEMS / meter.beats);

function placePulseBars(
  position: number,
  meter: Meter,
  mode: 'count' | 'read' | 'ear',
): PlaceBarsExercise {
  const bars = pulseBars(meter);
  const beats = numberWord(meter.beats);
  const prompts = {
    count: 'Pon la barra de compás que falta',
    read: `Pon las barras: compases de ${beats} pulsos`,
    ear: 'Escucha y pon las barras de compás',
  };
  return {
    position,
    skill: mode === 'ear' ? 'CompasPonerBarraOido' : 'CompasPonerBarra',
    mechanic: 'place-bars',
    prompt: prompts[mode],
    explanation:
      mode === 'ear'
        ? `El pulso fuerte vuelve cada ${beats}: la barra va justo antes de él.`
        : mode === 'count'
          ? 'La barra va justo antes de que la cuenta vuelva a 1.'
          : `Una barra cada ${beats} pulsos.`,
    meter,
    bars,
    figures: null,
    byEar: mode === 'ear',
    showSignature: false,
    showCount: mode === 'count',
    answer: barLinesOf(meter, bars),
  };
}

/** Siempre dos compases: sumar uno y ver que ahí va la barra. */
function placeFigureBars(
  position: number,
  meter: Meter,
  rhythms: readonly Rhythm[],
  random: RandomSource,
): PlaceBarsExercise {
  const bars = 2;
  const label = meterLabel(meter);
  return {
    position,
    skill: 'CompasPonerBarra',
    mechanic: 'place-bars',
    prompt: `Pon la barra de compás en este ${label}`,
    explanation: `Cada compás de ${label} dura lo mismo que ${contentOf(meter)}.`,
    meter,
    bars,
    figures: phrase(rhythms, bars, random, MAX_PLACE_ITEMS),
    byEar: false,
    showSignature: true,
    showCount: false,
    answer: barLinesOf(meter, bars),
  };
}

// ---------------------------------------------------------------------------
// Llenar un compás
// ---------------------------------------------------------------------------

/** Lo que se puede poner. En 6/8 sin blancas: taparían el pulso 4. */
const paletteOf = (meter: Meter): readonly FigureId[] =>
  meter.beats === SIX_EIGHT.beats ? [Q, E] : [H, Q, E];

/** Llenar un compás como se quiera. Empieza vacío: ninguna figura viene puesta. */
function fillFreely(position: number, meter: Meter, random: RandomSource): FillBarExercise {
  const label = meterLabel(meter);
  return {
    position,
    skill: 'CompasLlenar',
    mechanic: 'fill-bar',
    prompt: `Llena este compás de ${label} como quieras`,
    explanation: `En un compás de ${label} cabe lo mismo que en ${contentOf(meter)}.`,
    capacity: barUnitsOf(meter),
    given: [],
    palette: paletteOf(meter),
    rule: { kind: 'complete' },
    example: pickOne(rhythmsOf(meter), random),
    meter,
  };
}

/** Reglas para llenar un compás vacío, con una forma de cumplirlas. */
const METER_RULES: Record<string, readonly { rule: FillRule; example: Rhythm }[]> = {
  '3/4': [
    { rule: { kind: 'count', count: 2 }, example: [H, Q] },
    { rule: { kind: 'count', count: 4 }, example: [Q, Q, E, E] },
    { rule: { kind: 'mix', figures: [H, E] }, example: [H, E, E] },
  ],
  '4/4': [
    { rule: { kind: 'count', count: 3 }, example: [H, Q, Q] },
    { rule: { kind: 'count', count: 5 }, example: [Q, Q, Q, E, E] },
    { rule: { kind: 'mix', figures: [H, E] }, example: [H, E, E, E, E] },
  ],
  '6/8': [
    { rule: { kind: 'count', count: 4 }, example: [Q, E, Q, E] },
    { rule: { kind: 'count', count: 5 }, example: [Q, E, E, E, E] },
    { rule: { kind: 'mix', figures: [Q, E] }, example: [Q, E, Q, E] },
  ],
};

function fillMeter(position: number, meter: Meter, random: RandomSource): FillBarExercise {
  const label = meterLabel(meter);
  const { rule, example } = pickOne(METER_RULES[label], random);
  const how =
    rule.kind === 'count'
      ? `usando exactamente ${rule.count} figuras`
      : rule.kind === 'mix'
        ? `combinando ${rule.figures.map((id) => `${writtenName(id)}s`).join(' y ')}`
        : '';
  // La redonda se ofrece aunque no quepa: en 3/4 es justo lo que hay que notar.
  const palette: readonly FigureId[] = meter === THREE_FOUR ? ['whole', H, Q, E] : paletteOf(meter);
  return {
    position,
    skill: 'CompasLlenarRegla',
    mechanic: 'fill-bar',
    prompt: `Llena un compás de ${label} ${how}`,
    explanation: `Hay varias formas. Por ejemplo: ${example.map(writtenName).join(', ')}.`,
    capacity: barUnitsOf(meter),
    given: [],
    palette: rule.kind === 'mix' ? rule.figures : palette,
    rule,
    example,
    meter,
  };
}

function meterDictation(position: number, meter: Meter, random: RandomSource): FillBarExercise {
  const figures = pickOne(rhythmsOf(meter), random);
  return {
    position,
    skill: 'RitmoDictado',
    mechanic: 'fill-bar',
    prompt: `Escucha y escribe el ritmo en este compás de ${meterLabel(meter)}`,
    explanation: `Sonó: ${figures.map(writtenName).join(', ')}.`,
    capacity: rhythmUnits(figures),
    given: figures.slice(0, 1),
    palette: paletteOf(meter),
    rule: { kind: 'dictation', figures },
    example: figures,
    meter,
  };
}

// ---------------------------------------------------------------------------
// Las lecciones
// ---------------------------------------------------------------------------

const inGroupsOf = (meter: Meter) => `De ${meter.beats}`;

/**
 * Lección 1: el compás como grupo de 3 o de 4 pulsos. Ningún indicador
 * escrito. Va por bloques: primero se ve y se cuenta, luego se ponen barras y
 * al final se toca y se oye, siempre con la cuenta a la vista o despacio.
 */
function barsAndStrongBeat(random: RandomSource): LessonExercise[] {
  const [first, second] = shuffle(QUARTER_METERS, random);
  const [heard, heardLast] = shuffle(QUARTER_METERS, random);
  return [
    beatsPerBar(1, first),
    beatsPerBar(2, second),
    howManyBars(3, THREE_FOUR, randomInt(2, 4, random)),
    missingCount(4, first, false, random),
    missingCount(5, second, false, random),
    placePulseBars(6, FOUR_FOUR, 'count'),
    placePulseBars(7, THREE_FOUR, 'read'),
    tapStrong(8, FOUR_FOUR, { showCount: true, showSignature: false }, random),
    tapStrong(9, THREE_FOUR, { showCount: true, showSignature: false }, random),
    groupByEar(10, heard, EAR_BPMS, random),
    whichSounds(
      11,
      '¿Cuál suena en compases de 4 pulsos?',
      QUARTER_METERS,
      FOUR_FOUR,
      inGroupsOf,
      EAR_BPMS,
      random,
    ),
    groupByEar(12, heardLast, EAR_BPMS, random),
  ];
}

/**
 * Lección 2: el indicador de compás, en 3/4 y 4/4. Primero se lee, luego se
 * usa para llenar y separar compases, y solo uno de los ejercicios es de oído.
 */
function timeSignature(random: RandomSource): LessonExercise[] {
  const [first, second] = shuffle(QUARTER_METERS, random);
  const [plain, mixed] = shuffle(QUARTER_METERS, random);
  return [
    beatsInMeter(1, first),
    beatsInMeter(2, second),
    beatFigure(3, first),
    readMeter(4, second, random),
    whichMeter(5, plain, beatsLine(plain), random),
    fillFreely(6, FOUR_FOUR, random),
    fillFreely(7, THREE_FOUR, random),
    wellFilled(8, pickOne(QUARTER_METERS, random), random),
    placeFigureBars(9, THREE_FOUR, PLAIN_RHYTHMS['3/4'], random),
    whichMeter(10, mixed, mixedLine(mixed, random), random),
    meterByEar(11, QUARTER_METERS, EAR_BPMS, random),
    fillMeter(12, THREE_FOUR, random),
  ];
}

/**
 * La lección del 6/8. El pulso es la corchea y aparece el semifuerte. De oído
 * se compara con el 4/4; con el 3/4, que solo se distingue por el semifuerte,
 * recién en la mixta.
 */
function sixEight(random: RandomSource): LessonExercise[] {
  return [
    beatFigure(1, SIX_EIGHT),
    beatsInMeter(2, SIX_EIGHT),
    missingCount(3, SIX_EIGHT, true, random),
    semiStrongBeat(4),
    tapStrong(5, SIX_EIGHT, { showCount: true, showSignature: true }, random),
    beatsOfFigure(6, SIX_EIGHT, Q),
    fillFreely(7, SIX_EIGHT, random),
    wellFilled(8, SIX_EIGHT, random),
    placeFigureBars(9, SIX_EIGHT, rhythmsOf(SIX_EIGHT), random),
    meterByEar(10, [FOUR_FOUR, SIX_EIGHT], FAST_BPMS, random),
    tapStrong(11, SIX_EIGHT, { showCount: true, showSignature: true }, random),
    fillMeter(12, SIX_EIGHT, random),
  ];
}

/** Mixta de Compases y métrica: 3/4 y 4/4, con menos ayudas. */
function quarterMeters(random: RandomSource): LessonExercise[] {
  const [first, second] = shuffle(QUARTER_METERS, random);
  const [filled, dictated] = shuffle(QUARTER_METERS, random);
  return [
    readMeter(1, first, random),
    wellFilled(2, second, random),
    meterByEar(3, QUARTER_METERS, FAST_BPMS, random),
    tapStrong(4, first, { showCount: false, showSignature: true }, random),
    whichMeter(5, second, mixedLine(second, random), random),
    placeFigureBars(6, first, rhythmsOf(first), random),
    fillFreely(7, filled, random),
    whichSounds(
      8,
      '¿Cuál suena en 3/4?',
      QUARTER_METERS,
      THREE_FOUR,
      meterLabel,
      FAST_BPMS,
      random,
    ),
    tapStrong(9, second, { showCount: false, showSignature: true }, random),
    placePulseBars(10, first, 'ear'),
    fillMeter(11, dictated, random),
    meterDictation(12, filled, random),
  ];
}

/** Mixta del 6/8: los tres compases, con menos ayudas. */
function allMeters(random: RandomSource): LessonExercise[] {
  const any = () => pickOne(METERS, random);
  const signed = pickOne(QUARTER_METERS, random);
  const divided = any();
  // Blanca en 3/4 o 4/4 y negra en 6/8: las dos duran 2 pulsos; la negra en 4/4, uno.
  const [meter, figure] = pickOne(
    [
      [SIX_EIGHT, Q],
      [FOUR_FOUR, Q],
      [THREE_FOUR, H],
      [SIX_EIGHT, H],
    ] as const,
    random,
  );
  return [
    beatFigure(1, any()),
    wellFilled(2, any(), random),
    meterByEar(3, QUARTER_METERS, FAST_BPMS, random),
    tapStrong(
      4,
      pickOne(QUARTER_METERS, random),
      { showCount: false, showSignature: true },
      random,
    ),
    whichMeter(5, signed, mixedLine(signed, random), random),
    placeFigureBars(6, divided, rhythmsOf(divided), random),
    fillFreely(7, pickOne(QUARTER_METERS, random), random),
    beatsOfFigure(8, meter, figure),
    whichSounds(9, '¿Cuál suena en 6/8?', METERS, SIX_EIGHT, meterLabel, FAST_BPMS, random),
    fillFreely(10, SIX_EIGHT, random),
    tapStrong(11, SIX_EIGHT, { showCount: true, showSignature: true }, random),
    placePulseBars(12, pickOne(QUARTER_METERS, random), 'ear'),
    fillMeter(13, any(), random),
    meterDictation(14, any(), random),
  ];
}

export function generateMeterPractice(set: PracticeSetId, random: RandomSource): LessonExercise[] {
  switch (set) {
    case 'lesson1':
      return barsAndStrongBeat(random);
    case 'lesson2':
      return timeSignature(random);
    // Sin lección 3: aquí no se pide (`practiceSets`).
    case 'lesson3':
    case 'mixed':
      return quarterMeters(random);
  }
}

export function generateSixEightPractice(
  set: PracticeSetId,
  random: RandomSource,
): LessonExercise[] {
  return set === 'mixed' ? allMeters(random) : sixEight(random);
}
