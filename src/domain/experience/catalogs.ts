import { EXERCISE_LEVELS, hasScopeChoice } from '../ear-training';
import { hasPractice, LESSON_MODULES, ModuleId, PracticeSetId, practiceSets } from '../lessons';
import { CHORD_LEVELS } from '../singing';
import { ActivityRef, RoundKind, XpConcept } from './activity';
import { insertRow, NewRow } from './insertRow';
import { ExperienceDatabase } from './tables';

/**
 * Los catálogos y sus filas. Un `Codigo` ya publicado NO se cambia: es lo que
 * une el historial de cada teléfono con el catálogo de Supabase. Por eso no
 * lleva el número del módulo, que ya cambió una vez.
 */

type SectionCode = 'Ruta' | 'Ejercicios';
type ActivityTypeCode =
  'Teoria' | 'Practica' | 'Leccion' | 'PracticaMixta' | 'Nivel' | 'NivelIndividual';

interface CatalogSeed<C extends string> {
  readonly code: C;
  readonly name: string;
  readonly description: string;
}

const SECTIONS: readonly CatalogSeed<SectionCode>[] = [
  { code: 'Ruta', name: 'Ruta de aprendizaje', description: 'Módulos del Home' },
  { code: 'Ejercicios', name: 'Ejercicios', description: 'Rondas auditivas y de entonación' },
];

const ACTIVITY_TYPES: readonly CatalogSeed<ActivityTypeCode>[] = [
  { code: 'Teoria', name: 'Teoría', description: 'Las hojas de teoría de un módulo' },
  { code: 'Practica', name: 'Práctica', description: 'Práctica única de un módulo sin lecciones' },
  { code: 'Leccion', name: 'Lección', description: 'Una lección de la práctica de un módulo' },
  { code: 'PracticaMixta', name: 'Práctica mixta', description: 'Repaso de todas las lecciones' },
  { code: 'Nivel', name: 'Nivel', description: 'Ronda de un nivel con los anteriores' },
  { code: 'NivelIndividual', name: 'Solo este nivel', description: 'Ronda sin los anteriores' },
];

const CONCEPTS: readonly CatalogSeed<XpConcept>[] = [
  { code: 'Base', name: 'Por terminar', description: 'Terminar la actividad' },
  { code: 'PrimeraVez', name: 'Primera vez', description: 'Completarla por primera vez' },
  { code: 'Precision', name: 'Precisión', description: 'Pocos errores o ninguno' },
  { code: 'Correccion', name: 'Errores corregidos', description: 'Corregir lo que se falló' },
  {
    code: 'Repaso',
    name: 'Errores repasados',
    description: 'Resolver los fallos en el repaso final',
  },
];

const MODULE_CODES: Record<ModuleId, string> = {
  notes: 'NotasMusicales',
  pulse: 'PulsoTempo',
  figures: 'FigurasMusicales',
  meter: 'CompasesMetrica',
  rests: 'Silencios',
  prolongations: 'Prolongaciones',
  sixEight: 'CompasSeisOctavos',
  rhythmPatterns1: 'PatronesRitmicos1',
  rhythmPatterns2: 'PatronesRitmicos2',
};

const SET_CODES: Record<PracticeSetId, string> = {
  lesson1: 'Leccion1',
  lesson2: 'Leccion2',
  lesson3: 'Leccion3',
  mixed: 'PracticaMixta',
};

const ROUNDS: Record<RoundKind, { code: string; name: string }> = {
  interval: { code: 'IdentificacionIntervalo', name: 'Identificación de intervalo' },
  note: { code: 'IdentificacionNota', name: 'Identificación de nota' },
  singInterval: { code: 'EntonacionIntervalo', name: 'Entonación de intervalos' },
  singNote: { code: 'EntonacionNota', name: 'Entonación de notas' },
};
const ROUND_KINDS: readonly RoundKind[] = ['interval', 'note', 'singInterval', 'singNote'];

/** `T_Actividad.Codigo` de lo que hizo el usuario. */
export function activityCode(ref: ActivityRef): string {
  switch (ref.type) {
    case 'theory':
      return `${MODULE_CODES[ref.module]}Teoria`;
    case 'practice':
      return `${MODULE_CODES[ref.module]}${ref.set === null ? 'Practica' : SET_CODES[ref.set]}`;
    case 'round':
      return `${ROUNDS[ref.exercise].code}Nivel${ref.level}${ref.scope === 'own' ? 'Individual' : ''}`;
  }
}

interface ActivitySeed {
  readonly ref: ActivityRef;
  readonly type: ActivityTypeCode;
  readonly name: string;
}

function moduleActivities(module: ModuleId): ActivitySeed[] {
  const theory: ActivitySeed = { ref: { type: 'theory', module }, type: 'Teoria', name: 'Teoría' };
  const sets = practiceSets(module).map((set): ActivitySeed => ({
    ref: { type: 'practice', module, set: set.id },
    type: set.id === 'mixed' ? 'PracticaMixta' : 'Leccion',
    name: set.name,
  }));
  if (sets.length > 0 || !hasPractice(module)) return [theory, ...sets];
  return [
    theory,
    { ref: { type: 'practice', module, set: null }, type: 'Practica', name: 'Práctica' },
  ];
}

function roundActivities(exercise: RoundKind): ActivitySeed[] {
  const levels = exercise === 'singNote' ? CHORD_LEVELS : EXERCISE_LEVELS;
  const all = levels.map(({ number }): ActivitySeed => ({
    ref: { type: 'round', exercise, level: number, scope: 'all' },
    type: 'Nivel',
    name: `Nivel ${number}`,
  }));
  if (exercise !== 'singInterval') return all;
  const own = EXERCISE_LEVELS.filter(hasScopeChoice).map(({ number }): ActivitySeed => ({
    ref: { type: 'round', exercise, level: number, scope: 'own' },
    type: 'NivelIndividual',
    name: `Solo el nivel ${number}`,
  }));
  return [...all, ...own];
}

let refsByCode: ReadonlyMap<string, ActivityRef> | null = null;

/** Lo contrario de `activityCode`; `undefined` si esta versión no lo conoce. */
export function activityRefByCode(code: string): ActivityRef | undefined {
  refsByCode ??= new Map(
    [
      ...LESSON_MODULES.flatMap(({ id }) => moduleActivities(id)),
      ...ROUND_KINDS.flatMap(roundActivities),
    ].map(({ ref }) => [activityCode(ref), ref]),
  );
  return refsByCode.get(code);
}

type CatalogTable =
  'T_Seccion' | 'T_ActividadTipo' | 'T_ExperienciaConcepto' | 'T_ActividadGrupo' | 'T_Actividad';

/** Id de una fila de catálogo por su código. Lanza si no está sembrada. */
export function idByCode(database: ExperienceDatabase, table: CatalogTable, code: string): number {
  const row = database[table].find((item) => item.Codigo === code);
  if (row === undefined) throw new Error(`${table}: no existe el código ${code}`);
  return row.Id;
}

/**
 * Siembra las filas de catálogo que falten, resueltas por `Codigo`. Es la
 * "migración" local: al añadir una lección o un nivel a la app, su fila aparece
 * sin tocar los Id de las que ya usa el historial.
 */
export function seedCatalogs(database: ExperienceDatabase, at: string): ExperienceDatabase {
  let next = database;
  const seed = <T extends CatalogTable>(table: T, row: NewRow<T> & { readonly Codigo: string }) => {
    if (next[table].some((item) => item.Codigo === row.Codigo)) return;
    next = insertRow(next, table, row, at).database;
  };
  const catalogRow = (item: CatalogSeed<string>, index: number) => ({
    Codigo: item.code,
    Nombre: item.name,
    Descripcion: item.description,
    Orden: index + 1,
  });

  SECTIONS.forEach((item, index) => seed('T_Seccion', catalogRow(item, index)));
  ACTIVITY_TYPES.forEach((item, index) => seed('T_ActividadTipo', catalogRow(item, index)));
  CONCEPTS.forEach((item, index) => seed('T_ExperienciaConcepto', catalogRow(item, index)));

  const seedGroup = (
    section: SectionCode,
    code: string,
    name: string,
    order: number,
    activities: readonly ActivitySeed[],
  ) => {
    seed('T_ActividadGrupo', {
      IdSeccion: idByCode(next, 'T_Seccion', section),
      Codigo: code,
      Nombre: name,
      Descripcion: 'No Aplica',
      Orden: order,
    });
    activities.forEach((activity, index) =>
      seed('T_Actividad', {
        IdActividadGrupo: idByCode(next, 'T_ActividadGrupo', code),
        IdActividadTipo: idByCode(next, 'T_ActividadTipo', activity.type),
        Codigo: activityCode(activity.ref),
        Nombre: activity.name,
        Descripcion: 'No Aplica',
        Orden: index + 1,
      }),
    );
  };
  LESSON_MODULES.forEach(({ id, title, number }) =>
    seedGroup('Ruta', MODULE_CODES[id], title, number, moduleActivities(id)),
  );
  ROUND_KINDS.forEach((kind, index) =>
    seedGroup('Ejercicios', ROUNDS[kind].code, ROUNDS[kind].name, index + 1, roundActivities(kind)),
  );
  return next;
}
