import { Meter, WrittenId, writtenGroups } from '../rhythm';
import { Clip } from './clip';
import { LessonOption } from './exercise';
import { meterClip } from './meterTheory';

/**
 * Piezas que comparten los generadores de práctica (`*Practice.ts`). Son
 * internas del módulo: no salen por el barrel.
 */

/** Un ritmo escrito: figuras y silencios, con su puntillo o su ligadura. */
export type Rhythm = readonly WrittenId[];

/** Lo que se lee en una opción que solo suena. */
export const OPTION_LETTERS = ['A', 'B', 'C'] as const;

export const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

/** "negra, silencio de negra, blanca ligada a negra". */
export const listNames = (written: Rhythm) => writtenGroups(written).join(', ');

export const numberOption = (value: number): LessonOption => ({
  id: String(value),
  label: String(value),
});

/** Una opción que es una figura dibujada, o varias en fila. */
export const writtenOption = (written: Rhythm): LessonOption => ({
  id: written.join('-'),
  label: capitalize(listNames(written)),
  notation: { kind: 'figures', figures: written },
});

/** Un compás que suena con su pulso, tras contar uno entero. */
export const countedClip = (meter: Meter, written: Rhythm): Clip =>
  meterClip(meter, written, { countIn: true });

/**
 * Todo ritmo que suena se arma con trozos, nunca con figuras sueltas al azar:
 * una figura larga o un grupo de cortas que llena un pulso de negra. Así cada
 * pulso trae su ataque y el ritmo se sigue contando. Barajando figuras
 * sueltas salían ritmos como semicorchea-negra-semicorchea-negra, con todo a
 * contratiempo del pulso: imposibles de seguir para quien recién empieza.
 */
export type Cell<Id extends WrittenId = WrittenId> = readonly Id[];

/** Todas las formas distintas de ordenar unos trozos. */
export function arrangements<C extends Cell>(cells: readonly C[]): C[][] {
  if (cells.length === 0) return [[]];
  return [...new Set(cells)].flatMap((first) => {
    const rest = [...cells];
    rest.splice(cells.indexOf(first), 1);
    return arrangements(rest).map((tail) => [first, ...tail]);
  });
}
