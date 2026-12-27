const SOFT_HYPHEN = '\u00AD';
/** Las palabras cortas no se parten. */
const LONG_WORD = /[a-záéíóúüñ]{6,}/gi;
/** Una vocal y las consonantes que la separan de la siguiente. */
const BETWEEN_VOWELS = /[aeiouáéíóúü]([^aeiouáéíóúü]+)(?=[aeiouáéíóúü])/gi;
/** Dos consonantes que empiezan sílaba juntas ("tra", "che", "lla"). */
const TOGETHER = /(?:[bcfgp][lr]|[dt]r|ch|ll|rr)$/i;
/** Letras que quedan, como mínimo, a cada lado del guion. */
const MIN_LEFT = 2;
const MIN_RIGHT = 3;

/** Dónde empieza cada sílaba, salvo entre dos vocales, que nunca se separan. */
function syllableStarts(word: string): number[] {
  return [...word.matchAll(BETWEEN_VOWELS)].map((match) => {
    const consonants = match[1] ?? '';
    const end = (match.index ?? 0) + match[0].length;
    return end - (TOGETHER.test(consonants) ? 2 : 1);
  });
}

/**
 * Marca por dónde se puede partir cada palabra larga con guiones invisibles, que
 * solo se ven al final de una línea: sin ellos, un texto justificado en el ancho
 * de un teléfono deja huecos entre las palabras.
 */
export function hyphenate(text: string): string {
  return text.replace(LONG_WORD, (word) => {
    const starts = syllableStarts(word).filter(
      (start) => start >= MIN_LEFT && word.length - start >= MIN_RIGHT,
    );
    return [0, ...starts].map((start, index) => word.slice(start, starts[index])).join(SOFT_HYPHEN);
  });
}
