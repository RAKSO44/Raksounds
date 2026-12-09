/**
 * Las etapas y módulos del roadmap (`docs/roadmap/roadmap.md`) tal como se
 * muestran en la ruta del Home. Solo los módulos con `lessonId` tienen
 * contenido (teoría y práctica); el resto aparecen en la ruta como
 * "próximamente", sin adelantar nada de su contenido educativo.
 */

/**
 * Módulos que se abren en la ruta. Los Patrones rítmicos se abren aunque aún
 * no tengan teoría ni práctica (pedido del usuario, 2026-12-09): su tarjeta
 * se despliega como la de los demás y cada parte avisa "Próximamente".
 */
export type ModuleId =
  'notes' | 'pulse' | 'figures' | 'rests' | 'prolongations' | 'rhythmPatterns1' | 'rhythmPatterns2';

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
  readonly number: number;
  readonly title: string;
  readonly modules: readonly PathModule[];
}

export const LESSON_MODULES: readonly LessonModule[] = [
  { id: 'notes', number: 1, title: 'Las notas musicales' },
  { id: 'pulse', number: 2, title: 'Pulso y tempo' },
  { id: 'figures', number: 3, title: 'Figuras musicales' },
  { id: 'rests', number: 5, title: 'Silencios' },
  { id: 'prolongations', number: 6, title: 'Prolongaciones' },
  { id: 'rhythmPatterns1', number: 7, title: 'Patrones rítmicos 1' },
  { id: 'rhythmPatterns2', number: 8, title: 'Patrones rítmicos 2' },
];

export const STAGES: readonly Stage[] = [
  {
    number: 1,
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
    number: 2,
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
        lessonId: null,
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
      {
        number: 9,
        title: 'Lectura de charts rítmicos',
        topics: [
          'Representación de patrones rítmicos',
          'Agrupación de figuras',
          'Lectura de patrones básicos',
          'Relación entre notación y ejecución',
        ],
        lessonId: null,
      },
    ],
  },
  {
    number: 3,
    title: 'Notas y distancias',
    modules: [
      {
        number: 10,
        title: 'Pentagrama y claves',
        topics: ['Líneas y espacios', 'Notas en el pentagrama', 'Clave de Sol', 'Clave de Fa'],
        lessonId: null,
      },
      {
        number: 11,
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
        number: 12,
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
        number: 13,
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
        number: 14,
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
        number: 15,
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
        number: 16,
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
        number: 17,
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
        number: 18,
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
        number: 19,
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
