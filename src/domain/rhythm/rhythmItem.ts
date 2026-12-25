import { figureById, FigureId } from './figures';

/**
 * Lo que se escribe en una línea rítmica (Módulos 5 y 6): una figura que SUENA
 * (nota) o que CALLA (silencio), con o sin puntillo, y si va ligada a la
 * siguiente. Son propiedades, no casos: cualquier figura puede ser silencio,
 * llevar puntillo o ligarse, y todo lo demás (cuánto dura, cómo se dibuja,
 * cómo suena) se calcula a partir de ellas.
 */
export interface RhythmItem {
  readonly figure: FigureId;
  /** Un silencio: dura lo mismo que su figura, pero no suena. */
  readonly rest: boolean;
  /** El puntillo le suma la mitad de lo que dura. */
  readonly dotted: boolean;
  /**
   * Ligada a la siguiente: la siguiente no se vuelve a tocar, prolonga esta.
   * Solo cuenta si las dos son notas (ver `isTied`).
   */
  readonly tied: boolean;
}

interface ItemOptions {
  readonly dotted?: boolean;
  readonly tied?: boolean;
}

/** Una nota. */
export function noteItem(figure: FigureId, { dotted = false, tied = false }: ItemOptions = {}) {
  return { figure, rest: false, dotted, tied } satisfies RhythmItem;
}

/** Un silencio. Un silencio no se liga: no hay sonido que prolongar. */
export function restItem(figure: FigureId, { dotted = false }: ItemOptions = {}) {
  return { figure, rest: true, dotted, tied: false } satisfies RhythmItem;
}

/**
 * Lo escrito, en una sola palabra: una figura ('quarter') o su silencio
 * ('rest:quarter'). Es como los ejercicios nombran lo que se muestra, se pone
 * y se responde: se compara y se guarda como cualquier texto.
 */
export type RestId = `rest:${FigureId}`;
export type WrittenId = FigureId | RestId;

const REST_PREFIX = 'rest:';

export const restIdOf = (figure: FigureId): RestId => `${REST_PREFIX}${figure}`;

export const isRestId = (id: WrittenId): id is RestId => id.startsWith(REST_PREFIX);

/** La figura de algo escrito: la suya, o la que calla un silencio. */
export function writtenFigure(id: WrittenId): FigureId {
  // Seguro: tras el prefijo de un `RestId` solo puede ir un `FigureId`.
  return isRestId(id) ? (id.slice(REST_PREFIX.length) as FigureId) : id;
}

export function writtenItem(id: WrittenId): RhythmItem {
  return isRestId(id) ? restItem(writtenFigure(id)) : noteItem(id);
}

export function writtenIdOf({
  figure,
  rest,
}: {
  readonly figure: FigureId;
  readonly rest?: boolean;
}): WrittenId {
  return rest === true ? restIdOf(figure) : figure;
}

/** Lo que dura, en semicorcheas: un silencio, lo mismo que su figura. */
export const writtenUnits = (id: WrittenId) => figureById(writtenFigure(id)).units;

/** "negra", "silencio de negra". */
export function writtenName(id: WrittenId): string {
  const name = figureById(writtenFigure(id)).name.toLowerCase();
  return isRestId(id) ? `silencio de ${name}` : name;
}

/** Lo que el puntillo le suma: la mitad de su figura, en semicorcheas. */
export function dotUnits(item: Pick<RhythmItem, 'figure' | 'dotted'>): number {
  return item.dotted ? figureById(item.figure).units / 2 : 0;
}

/**
 * Cuánto dura, en semicorcheas. Con puntillo sobre una semicorchea da 1,5:
 * las mitades son exactas en coma flotante, así que sumar sigue sin errores.
 */
export function itemUnits(item: Pick<RhythmItem, 'figure' | 'dotted'>): number {
  return figureById(item.figure).units + dotUnits(item);
}

export function totalUnits(items: readonly RhythmItem[]): number {
  return items.reduce((sum, item) => sum + itemUnits(item), 0);
}

/** Dónde empieza cada una, en semicorcheas desde el inicio. */
export function itemStarts(items: readonly RhythmItem[]): number[] {
  let start = 0;
  return items.map((item) => {
    const at = start;
    start += itemUnits(item);
    return at;
  });
}

/** ¿La de `index` se puede ligar a la siguiente? Las dos tienen que sonar. */
export function canTie(items: readonly RhythmItem[], index: number): boolean {
  const next = items[index + 1];
  return !items[index].rest && next !== undefined && !next.rest;
}

/** ¿La de `index` está ligada a la siguiente (y la ligadura vale)? */
export function isTied(items: readonly RhythmItem[], index: number): boolean {
  return items[index].tied && canTie(items, index);
}

/** Pone o quita el silencio de la de `index` (al volverse silencio pierde su ligadura). */
export function toggleRestAt(items: readonly RhythmItem[], index: number): RhythmItem[] {
  return items.map((item, at) =>
    at === index ? { ...item, rest: !item.rest, tied: item.rest ? item.tied : false } : item,
  );
}

export function setDottedAt(
  items: readonly RhythmItem[],
  index: number,
  dotted: boolean,
): RhythmItem[] {
  return items.map((item, at) => (at === index ? { ...item, dotted } : item));
}

export function setTiedAt(
  items: readonly RhythmItem[],
  index: number,
  tied: boolean,
): RhythmItem[] {
  return items.map((item, at) => (at === index ? { ...item, tied } : item));
}

/**
 * ¿Suenan exactamente igual? Dos silencios de corchea y uno de negra se
 * escriben distinto, pero de oído no hay forma de distinguirlos.
 */
export function soundsAlike(a: readonly RhythmItem[], b: readonly RhythmItem[]): boolean {
  const [heardA, heardB] = [sounds(a), sounds(b)];
  return (
    totalUnits(a) === totalUnits(b) &&
    heardA.length === heardB.length &&
    heardA.every(
      ({ start, units }, index) => start === heardB[index].start && units === heardB[index].units,
    )
  );
}

/**
 * Un trozo de un sonido: lo que vale su figura o lo que lo PROLONGA (el
 * puntillo, o la nota ligada). Es lo que la barra de duración pinta distinto.
 */
export interface SoundPart {
  readonly start: number;
  readonly units: number;
  readonly prolongation: boolean;
}

/** Un sonido de principio a fin: lo que se toca UNA vez. */
export interface Sound {
  readonly start: number;
  readonly units: number;
  readonly parts: readonly SoundPart[];
}

/**
 * Los sonidos que se oyen: cada nota abre uno, salvo que la anterior esté
 * ligada a ella (entonces lo alarga); los silencios no suenan. Todo en
 * semicorcheas desde el inicio.
 */
export function sounds(items: readonly RhythmItem[]): Sound[] {
  const result: Sound[] = [];
  const starts = itemStarts(items);
  let open: { start: number; parts: SoundPart[] } | null = null;

  items.forEach((item, index) => {
    const start = starts[index];
    if (item.rest) return;
    const base = figureById(item.figure).units;
    const parts: SoundPart[] = [];
    if (open === null) {
      open = { start, parts };
      parts.push({ start, units: base, prolongation: false });
    } else {
      // Viene ligada: no se vuelve a tocar, toda ella prolonga el sonido.
      open.parts.push({ start, units: base, prolongation: true });
    }
    const dot = dotUnits(item);
    if (dot > 0) open.parts.push({ start: start + base, units: dot, prolongation: true });
    if (!isTied(items, index)) {
      const last = open.parts[open.parts.length - 1];
      result.push({
        start: open.start,
        units: last.start + last.units - open.start,
        parts: open.parts,
      });
      open = null;
    }
  });
  return result;
}
