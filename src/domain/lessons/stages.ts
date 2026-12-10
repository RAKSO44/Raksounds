/**
 * Las etapas y módulos del roadmap (`docs/roadmap/roadmap.md`) tal como se
 * muestran en la ruta del Home. Solo los módulos con `lessonId` pueden tener
 * contenido (teoría y práctica); el resto aparecen en la ruta como
 * "próximamente", solo con su título y temario: su tarjeta se abre para
 * verlo y Teoría y Ejercicios avisan de que llegan pronto.
 */

/**
 * Módulos con lección. Los Patrones rítmicos ya tienen id aunque aún no
 * tengan teoría ni práctica: en la ruta salen "Próximamente", como los demás
 * sin contenido.
 */
export type ModuleId =
  | 'notes'
  | 'pulse'
  | 'figures'
  | 'meter'
  | 'rests'
  | 'prolongations'
  | 'rhythmPatterns1'
  | 'rhythmPatterns2';

/** Un módulo con lección: teoría y práctica. */
export interface LessonModule {
  readonly id: ModuleId;
  /** Número visible ("Módulo 1"). */
  readonly number: number;
  readonly title: string;
}

/** Un módulo tal como aparece en la ruta, tenga lección o no. */
export interface PathModule {
  readonly number: number;
  readonly title: string;
  /** Los temas del módulo (el temario del roadmap), para su tarjeta. */
  readonly topics: readonly string[];
  /** La lección que abre, o `null` si aún es "próximamente". */
  readonly lessonId: ModuleId | null;
}

export interface Stage {
  /** Número visible ("Etapa 0"): la Introducción es la 0 y Ritmo, la 1. */
  readonly number: number;
  readonly title: string;
  readonly modules: readonly PathModule[];
}

export const LESSON_MODULES: readonly LessonModule[] = [
  { id: 'notes', number: 1, title: 'Las notas musicales' },
  { id: 'pulse', number: 2, title: 'Pulso y tempo' },
  { id: 'figures', number: 3, title: 'Figuras musicales' },
  { id: 'meter', number: 4, title: 'Compases y métrica' },
  { id: 'rests', number: 5, title: 'Silencios' },
  { id: 'prolongations', number: 6, title: 'Prolongaciones' },
  { id: 'rhythmPatterns1', number: 7, title: 'Patrones rítmicos 1' },
  { id: 'rhythmPatterns2', number: 8, title: 'Patrones rítmicos 2' },
];

export const STAGES: readonly Stage[] = [
  {
    number: 0,
    title: 'Introducción',
    modules: [
      {
        number: 1,
        title: 'Las notas musicales',
        topics: [
          'Las siete notas musicales',
          'Orden ascendente y descendente',
          'Repetición de las notas',
          'Octavas',
        ],
        lessonId: 'notes',
      },
      {
        number: 2,
        title: 'Pulso y tempo',
        topics: ['Qué es el pulso musical', 'Qué es el tempo', 'BPM', 'Lento, moderado y rápido'],
        lessonId: 'pulse',
      },
    ],
  },
  {
    number: 1,
    title: 'Ritmo',
    modules: [
      {
        number: 3,
        title: 'Figuras musicales',
        topics: [
          'Redonda, blanca y negra',
          'Corchea y semicorchea',
          'Relación entre las duraciones',
        ],
        lessonId: 'figures',
      },
      {
        number: 4,
        title: 'Compases y métrica',
        topics: [
          'Qué es un compás',
          'Barras de compás',
          'Numerador y denominador',
          'Compases 2/4, 3/4 y 4/4',
        ],
        lessonId: 'meter',
      },
      {
        number: 5,
        title: 'Silencios',
        topics: [
          'Qué es un silencio',
          'El silencio de cada figura',
          'Relación entre duración y silencio',
        ],
        lessonId: 'rests',
      },
      {
        number: 6,
        title: 'Prolongaciones',
        topics: ['Puntillo', 'Ligadura', 'Puntillo o ligadura'],
        lessonId: 'prolongations',
      },
      {
        number: 7,
        title: 'Patrones rítmicos 1',
        topics: ['Qué es un patrón rítmico', 'Galopa y galopa inversa', 'Síncopa'],
        lessonId: 'rhythmPatterns1',
      },
      {
        number: 8,
        title: 'Patrones rítmicos 2',
        topics: ['Saltillo', 'Tresillo'],
        lessonId: 'rhythmPatterns2',
      },
    ],
  },
  {
    number: 2,
    title: 'Lectura de charts',
    modules: [
      {
        number: 9,
        title: 'Anatomía de un chart',
        topics: [
          'Título y marca de tempo',
          'Cifra de compás',
          'Barras de compás y doble barra final',
          'Números de compás',
        ],
        lessonId: null,
      },
      {
        number: 10,
        title: 'Clave y armadura',
        topics: [
          'Para qué sirve la clave',
          'Clave de Sol, de Fa y de percusión',
          'Qué es la armadura',
          'Orden: clave, armadura y compás',
        ],
        lessonId: null,
      },
      {
        number: 11,
        title: 'El ritmo en el chart',
        topics: [
          'Notación de barras inclinadas',
          'Ritmo sobre una línea',
          'Silencio de compás entero',
          'Silencio de varios compases',
        ],
        lessonId: null,
      },
      {
        number: 12,
        title: 'Dinámicas',
        topics: ['Piano, mezzo y forte', 'De pp a ff', 'Crescendo y decrescendo'],
        lessonId: null,
      },
      {
        number: 13,
        title: 'Articulaciones y calderón',
        topics: ['Staccato', 'Acento', 'Tenuto', 'Calderón'],
        lessonId: null,
      },
      {
        number: 14,
        title: 'Repeticiones',
        topics: [
          'Barras de repetición',
          'Primera y segunda casilla',
          'Repetir el compás anterior',
        ],
        lessonId: null,
      },
      {
        number: 15,
        title: 'Saltos',
        topics: ['D.C. y Fine', 'Segno y D.S.', 'Coda y "To Coda"', 'D.C. al Fine y D.S. al Coda'],
        lessonId: null,
      },
      {
        number: 16,
        title: 'Lectura completa',
        topics: ['Recorrer un chart de principio a fin', 'Seguir un chart mientras suena'],
        lessonId: null,
      },
    ],
  },
  {
    number: 3,
    title: 'Notas y distancias',
    modules: [
      {
        number: 17,
        title: 'Pentagrama y claves',
        topics: ['Líneas y espacios', 'Notas en el pentagrama', 'Clave de Sol', 'Clave de Fa'],
        lessonId: null,
      },
      {
        number: 18,
        title: 'Tonos y semitonos',
        topics: [
          'Qué es un tono',
          'Qué es un semitono',
          'Distancias entre notas',
          'Su lugar en el teclado',
        ],
        lessonId: null,
      },
      {
        number: 19,
        title: 'Alteraciones musicales',
        topics: [
          'Sostenido',
          'Bemol',
          'Becuadro',
          'Cómo cambian la altura de una nota',
          'Una tecla, dos nombres',
        ],
        lessonId: null,
      },
    ],
  },
  {
    number: 4,
    title: 'Escalas, intervalos y tonalidades',
    modules: [
      {
        number: 20,
        title: 'Escalas mayores',
        topics: [
          'Qué es una escala',
          'Fórmula de tonos y semitonos',
          'Construcción de Do mayor',
          'Otras escalas mayores',
        ],
        lessonId: null,
      },
      {
        number: 21,
        title: 'Grados de la escala',
        topics: [
          'Qué son los grados',
          'Grados 1 al 7',
          'La tónica',
          'Grados estables y con tendencia',
          'Cantar por grados',
        ],
        lessonId: null,
      },
      {
        number: 22,
        title: 'Intervalos',
        topics: [
          'Qué es un intervalo',
          'Del unísono a la octava',
          'Mayores, menores y justos',
          'Reconocerlos de oído',
          'Aumentados y disminuidos',
        ],
        lessonId: null,
      },
      {
        number: 23,
        title: 'Escala menor natural',
        topics: [
          'Escala menor natural',
          'Su fórmula de tonos y semitonos',
          'En qué suena distinta a la mayor',
          'Relación entre mayores y menores',
        ],
        lessonId: null,
      },
      {
        number: 24,
        title: 'Escalas pentatónicas',
        topics: [
          'Qué es una escala pentatónica',
          'Pentatónica mayor',
          'Pentatónica menor',
          'Por qué no tienen semitonos',
        ],
        lessonId: null,
      },
      {
        number: 25,
        title: 'Tonalidades y armaduras',
        topics: [
          'Qué es una tonalidad',
          'Armaduras',
          'Tonalidades mayores y menores',
          'Tonalidades relativas',
        ],
        lessonId: null,
      },
      {
        number: 26,
        title: 'Círculo de quintas',
        topics: [
          'Qué es el círculo de quintas',
          'Orden de sostenidos y bemoles',
          'Tonalidades vecinas',
          'Relativas menores en el círculo',
        ],
        lessonId: null,
      },
    ],
  },
];

export function moduleById(id: string | undefined): LessonModule | undefined {
  return LESSON_MODULES.find((module) => module.id === id);
}
