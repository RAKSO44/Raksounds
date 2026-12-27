import { hyphenate } from '../hyphenate';

const visible = (text: string) => hyphenate(text).replaceAll('\u00AD', '-');

it.each([
  ['tratamiento', 'tra-ta-mien-to'],
  ['aplicación', 'apli-ca-ción'],
  ['contraseña', 'con-tra-se-ña'],
  ['transferencias', 'trans-fe-ren-cias'],
  ['desarrollo', 'de-sa-rro-llo'],
  ['Política', 'Po-lí-ti-ca'],
])('parte %s por sílabas', (word, expected) => {
  // Las sílabas finales de dos letras no se separan: quedarían solas en la línea.
  expect(visible(word)).toBe(expected.replace(/-(?=\p{L}{2}$)/u, ''));
});

it('no toca las palabras cortas, los números ni la puntuación', () => {
  expect(visible('Ley N.° 29733, de tu país.')).toBe('Ley N.° 29733, de tu país.');
});
