import {
  beatUnitsOf,
  FigureId,
  isRestId,
  Meter,
  Prolongation,
  sounds,
  soundsAlike,
  totalUnits,
  WrittenId,
  writtenIdOf,
  writtenItem,
  writtenUnits,
} from '../rhythm';
import { Clip } from './clip';

/**
 * Ejercicios de práctica del Home. Son DATOS serializables (sin funciones):
 * qué se pregunta, qué se ve u oye, las opciones ya barajadas y la respuesta
 * correcta. La pantalla elige cómo pintarlos según `mechanic`.
 */

/**
 * Figuras musicales escritas (Módulo 3), silencios (Módulo 5) o prolongaciones (Módulo 6): uno o varios sueltos en fila, o
 * varias unidas por barras (que se escriben distinto pero duran lo mismo).
 */
export type Notation =
  | { readonly kind: 'figures'; readonly figures: readonly WrittenId[] }
  | { readonly kind: 'beamed'; readonly figure: FigureId; readonly count: number };

/** Cada figura o silencio de lo escrito, en orden. */
export function notationFigures(notation: Notation): WrittenId[] {
  return notation.kind === 'figures'
    ? [...notation.figures]
    : Array.from({ length: notation.count }, () => notation.figure);
}

/** Un trozo de un enunciado: texto, o una figura dibujada en línea ("la mitad de 𝅗𝅥"). */
export type PromptPart = string | { readonly figure: FigureId };

export interface LessonOption {
  readonly id: string;
  /** Texto de la opción; en una opción que es una figura, su nombre (para el lector de pantalla). */
  readonly label: string;
  /** Nota que suena al tocar la opción (una ficha de nota que se oye). */
  readonly midi?: number;
  /** La opción ES lo escrito: se dibuja en vez del texto. */
  readonly notation?: Notation;
}

/**
 * Algo que se puede escuchar con nombre propio ("Primero", "Segundo"). Sin
 * `label` el botón es solo el ícono de escuchar (no debe delatar qué suena) y
 * `name` lo describe para el lector de pantalla.
 */
export interface LabeledClip {
  readonly label?: string;
  readonly name?: string;
  readonly clip: Clip;
}

/** Una casilla de una fila de notas: su nombre (`null` = el hueco) y su altura. */
export interface RowCell {
  readonly label: string | null;
  readonly midi: number;
}

/** Lo que acompaña a la pregunta, encima de las opciones. */
export type Stimulus =
  /**
   * La escala DO…SI como barras que suben; cada barra suena al tocarla
   * (`midis`). Al corregir, todas muestran su nombre.
   * - Sin `listen`: la barra `highlight` va marcada desde el principio y solo
   *   DO lleva nombre, como ancla para contar.
   * - Con `listen`: suena una nota y ninguna barra lleva nombre ni marca; la
   *   que sonó se pinta recién al corregir.
   */
  | {
      readonly kind: 'steps';
      readonly highlight: number;
      readonly midis: readonly number[];
      readonly listen: Clip | null;
    }
  /**
   * Una fila de notas con un hueco que hay que completar. Las notas suenan al
   * tocarlas; el hueco, solo después de corregir.
   */
  | { readonly kind: 'row'; readonly cells: readonly RowCell[] }
  /** Uno o varios sonidos que hay que escuchar antes de responder. */
  | { readonly kind: 'clips'; readonly clips: readonly LabeledClip[] }
  /**
   * Metrónomos que se encienden y apagan a voluntad (suena uno a la vez). Su
   * BPM no se ve hasta corregir.
   */
  | { readonly kind: 'metronomes'; readonly bpms: readonly number[] }
  /**
   * Figuras escritas en grande. Suenan al tocarlas, salvo que `muted` (hasta
   * corregir): cuando lo que se pregunta es justo cómo suenan.
   */
  | { readonly kind: 'notation'; readonly notation: Notation; readonly muted: boolean }
  /**
   * Dos notas seguidas: la primera es una figura conocida (la referencia) y la
   * segunda, la que hay que adivinar de oído. Sin referencia no se puede: una
   * figura no dura un tiempo fijo.
   */
  | { readonly kind: 'reference'; readonly known: FigureId; readonly hidden: FigureId }
  /**
   * Compases de pulsos, sin figuras (Módulo 4), con su botón de escuchar. Lo
   * que delataría la respuesta se esconde hasta corregir.
   */
  | {
      readonly kind: 'pulses';
      readonly meter: Meter;
      readonly bars: number;
      /** Una llave "un compás" bajo cada compás. */
      readonly braces: boolean;
      /** La cuenta bajo los pulsos ("1 2 3"). */
      readonly count: boolean;
      /** El pulso (desde 0) cuyo número falta en la cuenta. */
      readonly hiddenBeat?: number;
      /** Todas las marcas iguales: cuál es el fuerte solo se oye. */
      readonly flat?: boolean;
      /** Con su indicador de compás: siempre, salvo antes de enseñarlo. */
      readonly showSignature?: boolean;
    }
  /**
   * Compases con figuras. Lo que se pregunta sale recién al corregir: su
   * indicador o, con `missing`, lo que falta al final para llenarlo (el
   * indicador y la cuenta se ven entonces desde el principio).
   */
  | {
      readonly kind: 'score';
      readonly meter: Meter;
      readonly bars: number;
      readonly figures: readonly WrittenId[];
      readonly missing?: WrittenId;
    }
  /**
   * Un compás escrito con una nota señalada. Se oye y muestra la cuenta recién
   * al corregir: dirían dónde empieza cada nota.
   */
  | {
      readonly kind: 'bar';
      readonly meter: Meter;
      readonly figures: readonly WrittenId[];
      /** Las notas por las que se pregunta (su posición): van en azul. */
      readonly highlight: readonly number[];
    };

interface ExerciseBase {
  /** Posición dentro de la plantilla del módulo (desde 1). */
  readonly position: number;
  /** El enunciado en texto (es también lo que lee el lector de pantalla). */
  readonly prompt: string;
  /** El enunciado con figuras dibujadas en línea, si las lleva. */
  readonly promptParts?: readonly PromptPart[];
  /** Corrección breve de una frase, que se muestra al fallar. */
  readonly explanation: string;
}

/** Elegir una respuesta escrita. */
export interface ChoiceExercise extends ExerciseBase {
  readonly mechanic: 'choice';
  readonly stimulus: Stimulus | null;
  readonly options: readonly LessonOption[];
  readonly answer: string;
  /**
   * Las opciones con figuras suenan al tocarlas, salvo en las preguntas de
   * oído: ahí elegir comparando sonidos resolvería el ejercicio sin leerlas, y
   * suenan recién al corregir.
   */
  readonly mutedOptions?: boolean;
  /** El compás con cuyo pulso suenan las figuras al tocarlas (4/4 si no se dice). */
  readonly meter?: Meter;
}

/** Cada opción ES un sonido: se escucha y se elige. */
export interface ClipOption extends LessonOption {
  readonly clip: Clip;
  /** Lo que la opción era de verdad, visible solo al corregir ("120 BPM"). */
  readonly reveal: string;
}

export interface ClipChoiceExercise extends ExerciseBase {
  readonly mechanic: 'clip-choice';
  /** El compás escrito con el que se compara lo que suena en cada opción. */
  readonly written?: { readonly meter: Meter; readonly figures: readonly WrittenId[] };
  readonly options: readonly ClipOption[];
  readonly answer: string;
}

/**
 * Ordenar fichas: se tocan en orden o se arrastran a su hueco. Si traen
 * `midi`, suenan al tocarlas.
 */
export interface SequenceExercise extends ExerciseBase {
  readonly mechanic: 'sequence';
  /** Fichas barajadas. */
  readonly tiles: readonly LessonOption[];
  /** Ids de las fichas en el orden correcto. */
  readonly answer: readonly string[];
}

/**
 * Tocar siguiendo un pulso que suena sin parar: se empieza cuando se quiere y
 * se califican los `taps` toques, que deben caer en golpes seguidos.
 */
export interface TapExercise extends ExerciseBase {
  readonly mechanic: 'tap';
  readonly bpm: number;
  readonly taps: number;
  /** Tocar solo algunos pulsos del compás (Módulo 4). Sin esto, todos. */
  readonly accents?: TapAccents;
  /** Tocar un ritmo escrito: se calla en sus silencios (Módulo 5) y en lo que se prolonga (Módulo 6). */
  readonly pattern?: TapPattern;
}

/** Qué pulsos se tocan: el 1 de cada compás y, desde ahí, uno cada `every`. */
export interface TapAccents {
  readonly meter: Meter;
  /** De un toque al siguiente, en pulsos: el compás entero (el 1) o medio (el 1 y el 4 de 6/8). */
  readonly every: number;
  /** La cuenta se ve y avanza con el pulso; sin ella, se sigue solo de oído. */
  readonly showCount: boolean;
  /** Con la cuenta, su indicador de compás: siempre, salvo antes de enseñarlo. */
  readonly showSignature: boolean;
}

/** Un compás que se repite. Todo lo escrito empieza en un pulso o en su mitad. */
export interface TapPattern {
  readonly meter: Meter;
  readonly written: readonly WrittenId[];
  /** El pulso que suena se enciende en lo escrito; sin esto, hay que contarlo. */
  readonly follow: boolean;
}

/** Cuántos sitios tiene cada pulso: 2 si algo se toca a mitad de pulso, 1 si no. */
export function patternSlots({ meter, written }: TapPattern): 1 | 2 {
  const beatUnits = beatUnitsOf(meter);
  return sounds(written.map(writtenItem)).some(({ start }) => start % beatUnits !== 0) ? 2 : 1;
}

/** En qué sitios del compás (`patternSlots` por pulso) se toca: donde empieza un sonido. */
export function patternSounds(pattern: TapPattern): boolean[] {
  const items = pattern.written.map(writtenItem);
  const starts = sounds(items).map(({ start }) => start);
  const slotUnits = beatUnitsOf(pattern.meter) / patternSlots(pattern);
  return Array.from({ length: totalUnits(items) / slotUnits }, (_, slot) =>
    starts.includes(slot * slotUnits),
  );
}

/**
 * Silenciar lo que no suena (Módulo 5): un compás lleno de notas a la vista y,
 * de oído, el mismo con algunas calladas. Tocar una la cambia por su silencio,
 * como en la teoría: se escucha DÓNDE falta un sonido sin escribirlo todo.
 */
export interface SilenceExercise extends ExerciseBase {
  readonly mechanic: 'silence';
  readonly meter: Meter;
  readonly figures: readonly FigureId[];
  /** Cuáles callan (su posición en `figures`), en orden. */
  readonly answer: readonly number[];
}

/** Lo que suena de verdad: las notas con sus silencios puestos. */
export function silencedFigures(
  figures: readonly FigureId[],
  silent: readonly number[],
): WrittenId[] {
  return figures.map((id, index): WrittenId => (silent.includes(index) ? `rest:${id}` : id));
}

/**
 * Ligar lo que suena unido (Módulo 6): un compás de notas sueltas a la vista y,
 * de oído, el mismo con algunas ligadas. Tocar una la liga con la siguiente,
 * como en la teoría.
 */
export interface TieExercise extends ExerciseBase {
  readonly mechanic: 'tie';
  readonly meter: Meter;
  readonly figures: readonly FigureId[];
  /** Cuáles van ligadas a la siguiente (su posición en `figures`), en orden. */
  readonly answer: readonly number[];
}

/** Lo que suena de verdad: las notas con sus ligaduras puestas. */
export function tiedFigures(figures: readonly FigureId[], tied: readonly number[]): WrittenId[] {
  return figures.map((id, index): WrittenId => (tied.includes(index) ? `${id}~` : id));
}

/**
 * Poner las barras de compás donde van (Módulo 4), entre dos pulsos o dos
 * figuras. Los sitios se dan en semicorcheas desde el principio.
 */
export interface PlaceBarsExercise extends ExerciseBase {
  readonly mechanic: 'place-bars';
  readonly meter: Meter;
  readonly bars: number;
  /** Lo escrito, o `null` si son solo pulsos. */
  readonly figures: readonly WrittenId[] | null;
  /**
   * De oído: se escucha dónde cae el pulso fuerte. Leyendo, solo se puede
   * escuchar al corregir (los acentos dirían dónde va cada barra).
   */
  readonly byEar: boolean;
  /** Se muestra el indicador de compás. */
  readonly showSignature: boolean;
  /** Se muestra la cuenta bajo los pulsos. */
  readonly showCount: boolean;
  /** Dónde van las barras, en orden. */
  readonly answer: readonly number[];
}

/** Una opción que es un pulso sin fin a su BPM (oculto hasta corregir). */
export interface TempoOption extends LessonOption {
  readonly bpm: number;
}

/**
 * Elegir entre pulsos. Elegir una opción la hace sonar sin parar; elegirla de
 * nuevo la deselecciona y la apaga.
 */
export interface TempoChoiceExercise extends ExerciseBase {
  readonly mechanic: 'tempo-choice';
  readonly options: readonly TempoOption[];
  readonly answer: string;
}

/** Marcar, entre varios sonidos, los `answer.length` que van juntos. */
export interface PickExercise extends ExerciseBase {
  readonly mechanic: 'pick';
  /** Cada opción es un sonido; `reveal` es la nota que era, visible al corregir. */
  readonly options: readonly ClipOption[];
  /** Ids que hay que marcar (en cualquier orden). */
  readonly answer: readonly string[];
}

/**
 * Qué más pide la barra, además de llenarse:
 * - `complete`: solo completarla (ya trae figuras puestas).
 * - `count`: llenarla con exactamente `count` figuras.
 * - `mix`: llenarla combinando estas dos figuras (las dos, y solo ellas).
 * - `dictation`: escribir el ritmo que suena (`figures`, en ese orden). La
 *   barra entera es la referencia: como dura una redonda, las proporciones
 *   que se oyen dicen qué figura es cada nota. Vale cualquier escritura que
 *   suene igual (dos silencios de corchea por uno de negra).
 * - `rests`: combinar notas y silencios, con exactamente `count` silencios si
 *   lo dice.
 */
export type FillRule =
  | { readonly kind: 'complete' }
  | { readonly kind: 'count'; readonly count: number }
  | { readonly kind: 'mix'; readonly figures: readonly [FigureId, FigureId] }
  | { readonly kind: 'dictation'; readonly figures: readonly WrittenId[] }
  | { readonly kind: 'rests'; readonly count?: number };

/**
 * Llenar una barra rítmica con figuras, como en "¡Experimenta un poco!". Vale
 * cualquier forma que cumpla la regla, así que no hay UNA respuesta: se
 * califica con `judgeFilledBar` y `example` es solo una de las correctas.
 */
export interface FillBarExercise extends ExerciseBase {
  readonly mechanic: 'fill-bar';
  /** Duración de la barra, en semicorcheas. */
  readonly capacity: number;
  /** Figuras ya puestas al empezar: no se pueden quitar ni mover. */
  readonly given: readonly WrittenId[];
  /** Las figuras y silencios que se pueden poner (no se acaban). */
  readonly palette: readonly WrittenId[];
  /** Lo que se le puede poner a lo colocado: puntillo, ligadura (Módulo 6). */
  readonly tools?: readonly Prolongation[];
  readonly rule: FillRule;
  /** Una forma correcta de llenarla, la que se muestra al fallar. */
  readonly example: readonly WrittenId[];
  /** El compás que se llena (Módulo 4): se escribe su indicador y suena con su pulso. */
  readonly meter?: Meter;
}

export type LessonExercise =
  | ChoiceExercise
  | FillBarExercise
  | ClipChoiceExercise
  | TempoChoiceExercise
  | SequenceExercise
  | TapExercise
  | PickExercise
  | PlaceBarsExercise
  | SilenceExercise
  | TieExercise;

/** Lo que respondió el usuario, según la mecánica. */
export type LessonAnswer =
  | { readonly kind: 'option'; readonly id: string }
  | { readonly kind: 'sequence'; readonly ids: readonly string[] }
  /** Las opciones marcadas, sin orden. */
  | { readonly kind: 'set'; readonly ids: readonly string[] }
  /** El tap ya se calificó al terminar (`judgeTapsOnPulse`); aquí llega su veredicto. */
  | { readonly kind: 'tap'; readonly passed: boolean }
  /** La barra llena: todas sus figuras en orden, las que ya traía incluidas. */
  | { readonly kind: 'bar'; readonly figures: readonly WrittenId[] }
  /** Dónde se pusieron las barras de compás, en semicorcheas y sin orden. */
  | { readonly kind: 'bar-lines'; readonly at: readonly number[] }
  /** Qué notas se callaron (su posición), sin orden. */
  | { readonly kind: 'silenced'; readonly at: readonly number[] }
  /** Qué notas se ligaron a su siguiente (su posición), sin orden. */
  | { readonly kind: 'tied'; readonly at: readonly number[] };

export function isAnswerCorrect(exercise: LessonExercise, answer: LessonAnswer): boolean {
  switch (exercise.mechanic) {
    case 'choice':
    case 'clip-choice':
    case 'tempo-choice':
      return answer.kind === 'option' && answer.id === exercise.answer;
    case 'sequence':
      return (
        answer.kind === 'sequence' &&
        answer.ids.length === exercise.answer.length &&
        firstSequenceError(exercise.answer, answer.ids) === null
      );
    case 'tap':
      return answer.kind === 'tap' && answer.passed;
    case 'pick':
      return (
        answer.kind === 'set' &&
        answer.ids.length === exercise.answer.length &&
        exercise.answer.every((id) => answer.ids.includes(id))
      );
    case 'fill-bar':
      return answer.kind === 'bar' && judgeFilledBar(exercise, answer.figures);
    case 'place-bars':
      return (
        answer.kind === 'bar-lines' &&
        answer.at.length === exercise.answer.length &&
        exercise.answer.every((at) => answer.at.includes(at))
      );
    case 'silence':
      return (
        answer.kind === 'silenced' &&
        answer.at.length === exercise.answer.length &&
        exercise.answer.every((at) => answer.at.includes(at))
      );
    case 'tie':
      return (
        answer.kind === 'tied' &&
        answer.at.length === exercise.answer.length &&
        exercise.answer.every((at) => answer.at.includes(at))
      );
  }
}

/** Dónde empieza cada pulso o figura de un ejercicio de poner barras, en semicorcheas. */
export function placeBarsStarts({ figures, meter, bars }: PlaceBarsExercise): number[] {
  const units =
    figures === null
      ? Array.from({ length: bars * meter.beats }, () => beatUnitsOf(meter))
      : figures.map(writtenUnits);
  return units.map((_, index) => units.slice(0, index).reduce((sum, value) => sum + value, 0));
}

/** ¿Se puede poner? Está en la paleta y sus marcas salen de las herramientas. */
function isAllowed({ palette, tools = [] }: FillBarExercise, id: WrittenId): boolean {
  const { figure, rest, dotted, tied } = writtenItem(id);
  return (
    palette.includes(writtenIdOf({ figure, rest })) &&
    (!dotted || tools.includes('dot')) &&
    (!tied || tools.includes('tie'))
  );
}

/**
 * ¿La barra quedó bien llena? Sus figuras suman justo su duración, empiezan
 * por las que ya traía, lo añadido sale de la paleta y se cumple la regla.
 */
export function judgeFilledBar(exercise: FillBarExercise, figures: readonly WrittenId[]): boolean {
  const total = figures.reduce((sum, id) => sum + writtenUnits(id), 0);
  if (total !== exercise.capacity) return false;
  const added = [...figures];
  for (const id of exercise.given) {
    const at = added.indexOf(id);
    if (at < 0) return false;
    added.splice(at, 1);
  }
  if (!added.every((id) => isAllowed(exercise, id))) return false;
  const { rule } = exercise;
  switch (rule.kind) {
    case 'complete':
      return true;
    case 'count':
      return figures.length === rule.count;
    case 'mix':
      return (
        figures.every((id) => rule.figures.some((figure) => figure === id)) &&
        rule.figures.every((id) => figures.includes(id))
      );
    case 'dictation':
      return soundsAlike(figures.map(writtenItem), rule.figures.map(writtenItem));
    case 'rests': {
      const rests = figures.filter(isRestId).length;
      return rests > 0 && rests < figures.length && rests === (rule.count ?? rests);
    }
  }
}

/**
 * Primera posición en la que una secuencia se aparta de la correcta, o `null`
 * si está bien. Es la que se resalta al corregir.
 */
export function firstSequenceError(
  answer: readonly string[],
  given: readonly string[],
): number | null {
  for (let i = 0; i < answer.length; i += 1) {
    if (given[i] !== answer[i]) return i;
  }
  return null;
}

/** ¿El ejercicio pide escuchar algo antes de habilitar la respuesta? */
export function stimulusClips(exercise: LessonExercise): readonly Clip[] {
  if (exercise.mechanic !== 'choice' || exercise.stimulus === null) return [];
  return clipsOfStimulus(exercise.stimulus);
}

/** Sonidos de un estímulo, en el orden en que se muestran sus botones. */
export function clipsOfStimulus(stimulus: Stimulus): readonly Clip[] {
  if (stimulus.kind === 'clips') return stimulus.clips.map((item) => item.clip);
  if (stimulus.kind === 'steps' && stimulus.listen !== null) return [stimulus.listen];
  return [];
}
