import { FigureId } from '@/domain/rhythm';

import { Segment } from './RichText';

/**
 * Un bloque del recuadro de detalle: un párrafo, o cuánto ocupa la figura de
 * la "unidad entera" (la pizza y la barra, `FigurePortion`).
 */
export type DetailBlock = readonly Segment[] | { readonly portion: FigureId };

/**
 * Lo que dice el recuadro de detalle de la tabla de figuras al elegir una:
 * corto. Se va de la que más dura a la que menos, así que cada figura se
 * compara SOLO con la anterior ("dura la mitad de…"), nunca "el doble de".
 * La redonda es la pizza entera; cada figura siguiente, la mitad de lo que
 * se veía en la anterior.
 */
export const FIGURE_DETAILS: Record<FigureId, readonly DetailBlock[]> = {
  whole: [
    [
      'Es la ',
      { text: '"unidad entera"', mark: 'highlight' },
      '. Imagínalo como una pizza:',
    ],
    { portion: 'whole' },
  ],
  half: [['Dura la mitad de ', { figure: 'whole' }], { portion: 'half' }],
  quarter: [['Dura la mitad de ', { figure: 'half' }], { portion: 'quarter' }],
  eighth: [
    ['Dura la mitad de ', { figure: 'quarter' }],
    { portion: 'eighth' },
    ['Puedes escribirlas juntas así:'],
    [{ figure: 'eighth' }, { figure: 'eighth' }, ' = ', { beamed: 'eighth', count: 2 }],
    [
      { figure: 'eighth' },
      { figure: 'eighth' },
      { figure: 'eighth' },
      { figure: 'eighth' },
      ' = ',
      { beamed: 'eighth', count: 4 },
    ],
  ],
  sixteenth: [
    ['Dura la mitad de ', { figure: 'eighth' }],
    { portion: 'sixteenth' },
    ['Puedes escribirlas juntas así:'],
    [{ figure: 'sixteenth' }, { figure: 'sixteenth' }, ' = ', { beamed: 'sixteenth', count: 2 }],
    [
      { figure: 'sixteenth' },
      { figure: 'sixteenth' },
      { figure: 'sixteenth' },
      { figure: 'sixteenth' },
      ' = ',
      { beamed: 'sixteenth', count: 4 },
    ],
  ],
};
