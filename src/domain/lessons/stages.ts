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
  | 'sixEight'
  | 'rhythmPatterns1'
  | 'rhythmPatterns2';

/**
 * Cualquier módulo de la ruta, tenga lección o no. Es su identidad estable: el
 * número cambia cada vez que se reordena la ruta.
 */
export type PathModuleId =
  | ModuleId
  | 'steps'
  | 'accidentals'
  | 'majorScale'
  | 'degrees'
  | 'intervals1'
  | 'intervals2'
  | 'intervals3'
  | 'minorScale'
  | 'pentatonics'
  | 'rhythmPatterns3'
  | 'chords'
  | 'majorMinorChords'
  | 'arpeggios'
  | 'inversions'
  | 'dimAugChords'
  | 'keys'
  | 'diatonicChords'
  | 'functions'
  | 'progressions'
  | 'seventhChords'
  | 'otherMinorScales'
  | 'circleOfFifths'
  | 'staff'
  | 'keySignatures'
  | 'chartAnatomy'
  | 'chartRhythm'
  | 'dynamics'
  | 'articulations'
  | 'repeats'
  | 'jumps'
  | 'fullReading';

/** Un módulo con lección: teoría y práctica. */
export interface LessonModule {
  readonly id: ModuleId;
  /** Número visible ("Módulo 1"). */
  readonly number: number;
  readonly title: string;
}

/** Un módulo tal como aparece en la ruta, tenga lección o no. */
export interface PathModule {
  readonly id: PathModuleId;
  /** Número visible: su lugar en la ruta. */
  readonly number: number;
  readonly title: string;
  /** Los temas del módulo (el temario del roadmap), para su tarjeta. */
  readonly topics: readonly string[];
  /**
   * Los módulos cuyo contenido usa directamente. No bloquean nada: garantizan
   * (con un test) que la ruta no use un tema antes de enseñarlo, y dicen qué
   * conviene haber visto antes de un ejercicio (`exerciseGuide.ts`).
   */
  readonly requires: readonly PathModuleId[];
  /** La lección que abre, o `null` si aún es "próximamente". */
  readonly lessonId: ModuleId | null;
}

export interface Stage {
  /** Número visible ("Etapa 0"): la Introducción es la 0 y Ritmo, la 1. */
  readonly number: number;
  readonly title: string;
  readonly modules: readonly PathModule[];
}

type ModuleSeed = Omit<PathModule, 'number' | 'lessonId'>;

/** Los que ya tienen lección. */
const LESSON_IDS: Record<ModuleId, true> = {
  notes: true,
  pulse: true,
  figures: true,
  meter: true,
  rests: true,
  prolongations: true,
  sixEight: true,
  rhythmPatterns1: true,
  rhythmPatterns2: true,
};

function lessonIdOf(id: PathModuleId): ModuleId | null {
  // Seguro: las claves de `LESSON_IDS` son justo los `ModuleId`.
  return id in LESSON_IDS ? (id as ModuleId) : null;
}

const STAGE_SEEDS: readonly { title: string; modules: readonly ModuleSeed[] }[] = [
  {
    title: 'Introducción',
    modules: [
      {
        id: 'notes',
        title: 'Las notas musicales',
        topics: [
          'Las siete notas musicales',
          'Orden ascendente y descendente',
          'Repetición de las notas',
          'Octavas',
        ],
        requires: [],
      },
      {
        id: 'pulse',
        title: 'Pulso y tempo',
        topics: ['Qué es el pulso musical', 'Qué es el tempo', 'BPM', 'Lento, moderado y rápido'],
        requires: [],
      },
    ],
  },
  {
    title: 'Ritmo',
    modules: [
      {
        id: 'figures',
        title: 'Figuras musicales',
        topics: [
          'Redonda, blanca y negra',
          'Corchea y semicorchea',
          'Relación entre las duraciones',
        ],
        requires: ['pulse'],
      },
      {
        id: 'meter',
        title: 'Compases y métrica',
        topics: [
          'Qué es un compás',
          'La barra de compás',
          'El indicador de compás',
          'La métrica: 3/4 y 4/4',
        ],
        requires: ['figures'],
      },
      {
        id: 'rests',
        title: 'Silencios',
        topics: [
          'Qué es un silencio',
          'El silencio de cada figura',
          'Relación entre duración y silencio',
        ],
        requires: ['meter'],
      },
      {
        id: 'prolongations',
        title: 'Prolongaciones',
        topics: ['Puntillo', 'Ligadura', 'Puntillo o ligadura'],
        requires: ['rests'],
      },
    ],
  },
  {
    title: 'La escala mayor',
    modules: [
      {
        id: 'steps',
        title: 'Tonos y semitonos',
        topics: [
          'Qué es un semitono',
          'Qué es un tono',
          'Distancias entre notas',
          'Su lugar en el teclado',
        ],
        requires: ['notes'],
      },
      {
        id: 'accidentals',
        title: 'Alteraciones musicales',
        topics: [
          'Sostenido',
          'Bemol',
          'Cómo cambian la altura de una nota',
          'Una tecla, dos nombres',
        ],
        requires: ['steps'],
      },
      {
        id: 'majorScale',
        title: 'Escalas mayores',
        topics: [
          'Qué es una escala',
          'Fórmula de tonos y semitonos',
          'Construcción de Do mayor',
          'Otras escalas mayores',
        ],
        requires: ['accidentals'],
      },
      {
        id: 'degrees',
        title: 'Grados de la escala',
        topics: [
          'Qué son los grados',
          'La tónica',
          'Grados 1 al 7',
          'Grados estables y con tendencia',
          'Cantar por grados',
        ],
        requires: ['majorScale'],
      },
    ],
  },
  {
    title: 'Intervalos y escalas',
    modules: [
      {
        id: 'intervals1',
        title: 'Intervalos 1',
        topics: ['Qué es un intervalo', 'Unísono y 8ª', '5ª justa', '3ª mayor'],
        requires: ['degrees'],
      },
      {
        id: 'intervals2',
        title: 'Intervalos 2',
        topics: ['2ª mayor', '6ª mayor', '4ª justa', '7ª mayor'],
        requires: ['intervals1'],
      },
      {
        id: 'intervals3',
        title: 'Intervalos 3',
        topics: [
          'De mayor a menor: un semitono menos',
          '3ª menor',
          '2ª, 6ª y 7ª menores',
          'Aumentados y disminuidos',
          'El tritono',
        ],
        requires: ['intervals2'],
      },
      {
        id: 'minorScale',
        title: 'Escala menor natural',
        topics: [
          'Su fórmula de tonos y semitonos',
          'En qué suena distinta a la mayor',
          'La relativa: las mismas notas desde el grado 6',
        ],
        requires: ['degrees', 'intervals3'],
      },
      {
        id: 'pentatonics',
        title: 'Escalas pentatónicas',
        topics: [
          'Qué es una escala pentatónica',
          'Pentatónica mayor',
          'Pentatónica menor',
          'Por qué no tienen semitonos',
        ],
        requires: ['minorScale'],
      },
    ],
  },
  {
    title: 'Más ritmo',
    modules: [
      {
        id: 'sixEight',
        title: 'El compás de 6/8',
        topics: [
          'La corchea como pulso',
          'Fuerte y semifuerte: el 1 y el 4',
          'En qué se distingue del 3/4',
        ],
        requires: ['meter', 'prolongations'],
      },
      {
        id: 'rhythmPatterns1',
        title: 'Patrones rítmicos 1',
        topics: ['Qué es un patrón rítmico', 'Galopa', 'Galopa inversa'],
        requires: ['meter'],
      },
      {
        id: 'rhythmPatterns2',
        title: 'Patrones rítmicos 2',
        topics: ['Contratiempo', 'Síncopa', 'Contratiempo o síncopa'],
        requires: ['rests', 'rhythmPatterns1'],
      },
      {
        id: 'rhythmPatterns3',
        title: 'Patrones rítmicos 3',
        topics: ['Saltillo', 'Tresillo', 'Saltillo o tresillo'],
        requires: ['prolongations', 'rhythmPatterns1'],
      },
    ],
  },
  {
    title: 'Acordes y arpegios',
    modules: [
      {
        id: 'chords',
        title: 'Construcción de acordes',
        topics: ['Qué es un acorde', 'Fundamental, 3ª y 5ª', 'Tríadas: terceras apiladas'],
        requires: ['intervals3'],
      },
      {
        id: 'majorMinorChords',
        title: 'Acordes mayores y menores',
        topics: [
          'El acorde mayor',
          'El acorde menor',
          'Diferenciarlos de oído',
          'Su cifrado: C y Cm',
        ],
        requires: ['chords'],
      },
      {
        id: 'arpeggios',
        title: 'Arpegios',
        topics: ['Qué es un arpegio', 'Arpegio mayor', 'Arpegio menor'],
        requires: ['majorMinorChords'],
      },
      {
        id: 'inversions',
        title: 'Inversiones',
        topics: [
          'Estado fundamental',
          'Primera inversión',
          'Segunda inversión',
          'Cifrado con bajo: C/E',
        ],
        requires: ['majorMinorChords'],
      },
      {
        id: 'dimAugChords',
        title: 'Acordes disminuidos y aumentados',
        topics: ['El acorde disminuido', 'El acorde aumentado', 'Las cuatro tríadas, comparadas'],
        requires: ['majorMinorChords'],
      },
    ],
  },
  {
    title: 'Armonía',
    modules: [
      {
        id: 'keys',
        title: 'Tonalidades',
        topics: ['Qué es una tonalidad', 'Tonalidades mayores y menores', 'Tonalidades relativas'],
        requires: ['minorScale'],
      },
      {
        id: 'diatonicChords',
        title: 'Armonización de la escala mayor',
        topics: [
          'Un acorde sobre cada grado',
          'Mayores, menores y el disminuido',
          'Números romanos: I, ii, iii, IV, V, vi, vii°',
        ],
        requires: ['keys', 'dimAugChords'],
      },
      {
        id: 'functions',
        title: 'Funciones armónicas',
        topics: ['Tónica: reposo', 'Subdominante: salida', 'Dominante: tensión'],
        requires: ['diatonicChords'],
      },
      {
        id: 'progressions',
        title: 'Progresiones y círculos armónicos',
        topics: [
          'Qué es una progresión',
          'I–IV–V y I–V–vi–IV',
          'Qué es un círculo armónico',
          'El círculo I–vi–IV–V',
        ],
        requires: ['functions'],
      },
      {
        id: 'seventhChords',
        title: 'Acordes con séptima',
        topics: ['Cuatro notas: la cuatríada', 'maj7, m7 y 7', 'La séptima de dominante'],
        requires: ['functions'],
      },
      {
        id: 'otherMinorScales',
        title: 'Escalas menores armónica y melódica',
        topics: ['La sensible', 'Menor armónica', 'Menor melódica', 'Las tres menores, comparadas'],
        requires: ['functions'],
      },
      {
        id: 'circleOfFifths',
        title: 'Círculo de quintas',
        topics: [
          'Qué es el círculo de quintas',
          'Orden de sostenidos y bemoles',
          'Tonalidades vecinas',
          'No es un círculo armónico',
        ],
        requires: ['keys', 'progressions'],
      },
    ],
  },
  {
    title: 'Lectura de partituras',
    modules: [
      {
        id: 'staff',
        title: 'Pentagrama y claves',
        topics: [
          'Líneas y espacios',
          'Notas en el pentagrama',
          'Clave de Sol y clave de Fa',
          'Becuadro',
        ],
        requires: ['accidentals'],
      },
      {
        id: 'keySignatures',
        title: 'Armaduras',
        topics: ['Qué es la armadura', 'Leer una armadura', 'Orden: clave, armadura y compás'],
        requires: ['staff', 'circleOfFifths'],
      },
      {
        id: 'chartAnatomy',
        title: 'Anatomía de un chart',
        topics: [
          'Título y marca de tempo',
          'Doble barra final',
          'Números de compás',
          'Los cifrados sobre el compás',
        ],
        requires: ['meter', 'inversions', 'seventhChords', 'keySignatures'],
      },
      {
        id: 'chartRhythm',
        title: 'El ritmo en el chart',
        topics: [
          'Notación de barras inclinadas',
          'Ritmo sobre una línea',
          'Silencio de compás entero',
          'Silencio de varios compases',
        ],
        requires: ['chartAnatomy', 'rhythmPatterns2', 'rhythmPatterns3'],
      },
      {
        id: 'dynamics',
        title: 'Dinámicas',
        topics: ['Piano, mezzo y forte', 'De pp a ff', 'Crescendo y decrescendo'],
        requires: ['chartAnatomy'],
      },
      {
        id: 'articulations',
        title: 'Articulaciones y calderón',
        topics: ['Staccato', 'Acento', 'Tenuto', 'Calderón'],
        requires: ['chartAnatomy'],
      },
      {
        id: 'repeats',
        title: 'Repeticiones',
        topics: ['Barras de repetición', 'Primera y segunda casilla', 'Repetir el compás anterior'],
        requires: ['chartAnatomy'],
      },
      {
        id: 'jumps',
        title: 'Saltos',
        topics: ['D.C. y Fine', 'Segno y D.S.', 'Coda y "To Coda"', 'D.C. al Fine y D.S. al Coda'],
        requires: ['repeats'],
      },
      {
        id: 'fullReading',
        title: 'Lectura completa',
        topics: ['Recorrer un chart de principio a fin', 'Seguir un chart mientras suena'],
        requires: ['chartRhythm', 'dynamics', 'articulations', 'jumps'],
      },
    ],
  },
];

/** Los números salen del orden: reordenar la ruta es mover un bloque. */
export const STAGES: readonly Stage[] = STAGE_SEEDS.map((stage, index) => {
  const before = STAGE_SEEDS.slice(0, index).reduce((sum, { modules }) => sum + modules.length, 0);
  return {
    number: index,
    title: stage.title,
    modules: stage.modules.map((module, position) => ({
      ...module,
      number: before + position + 1,
      lessonId: lessonIdOf(module.id),
    })),
  };
});

export const PATH_MODULES: readonly PathModule[] = STAGES.flatMap((stage) => stage.modules);

/** La etapa a la que pertenece un módulo. */
export function stageOfModule(id: PathModuleId): Stage {
  const stage = STAGES.find(({ modules }) => modules.some((module) => module.id === id));
  if (stage === undefined) throw new RangeError(`Módulo fuera de la ruta: ${id}`);
  return stage;
}

export const LESSON_MODULES: readonly LessonModule[] = PATH_MODULES.flatMap(
  ({ lessonId, number, title }) => (lessonId === null ? [] : [{ id: lessonId, number, title }]),
);

export function moduleById(id: string | undefined): LessonModule | undefined {
  return LESSON_MODULES.find((module) => module.id === id);
}
