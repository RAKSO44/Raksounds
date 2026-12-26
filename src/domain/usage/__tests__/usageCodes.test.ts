import { ActivityRef, activityCode } from '../../experience';
import { generatePractice, LESSON_MODULES, LessonExercise, practiceSets } from '../../lessons';
import { ROUND_SKILLS } from '../answers';
import {
  CHORD_FUNCTION_CODES,
  INTERVAL_CODES,
  NOTE_CODES,
  SCALE_CODES,
  SONORITY_CODES,
} from '../codes';

/** Un código sin su migración sería una métrica que el servidor rechaza al subirla. */
const MIGRATIONS = 'supabase/migrations';
// El proyecto no incluye los tipos de Node: se declara solo lo que se usa.
const { readdirSync, readFileSync } = jest.requireActual<{
  readdirSync: (path: string) => string[];
  readFileSync: (path: string, encoding: 'utf8') => string;
}>('fs');
const catalog = (table: string) =>
  readdirSync(MIGRATIONS)
    .map((file) => readFileSync(`${MIGRATIONS}/${file}`, 'utf8'))
    .flatMap((sql) => sql.match(/INSERT INTO catalogo\."T_\w+"[\s\S]*?;/g) ?? [])
    .filter((insert) => insert.startsWith(`INSERT INTO catalogo."${table}"`))
    .join('\n');

/** Los `Codigo` de un catálogo sin FK: lo primero de cada fila. */
const codesOf = (table: string) =>
  [...catalog(table).matchAll(/^\s*,?\('(\w+)'/gm)].map(([, code]) => code).sort();

test.each([
  ['T_Intervalo', Object.values(INTERVAL_CODES)],
  ['T_AcordeTipo', Object.values(SONORITY_CODES)],
  ['T_AcordeFuncion', Object.values(CHORD_FUNCTION_CODES)],
  ['T_EscalaTipo', Object.values(SCALE_CODES)],
  ['T_Nota', [...NOTE_CODES]],
  ['T_ActividadEstado', ['Terminada', 'Abandonada']],
  ['T_RespuestaResultado', ['Correcto', 'Casi', 'Incorrecto']],
  ['T_Plataforma', ['Android', 'Ios', 'Web']],
])('%s tiene justo los códigos de la app', (table, codes) => {
  expect(codesOf(table)).toEqual([...codes].sort());
});

const MECHANICS: Record<LessonExercise['mechanic'], string> = {
  choice: 'ElegirOpcion',
  'clip-choice': 'ElegirSonido',
  'tempo-choice': 'ElegirTempo',
  sequence: 'Ordenar',
  pick: 'MarcarVarios',
  tap: 'TocarPulso',
  'fill-bar': 'LlenarBarra',
  'place-bars': 'PonerBarras',
  silence: 'Silenciar',
  tie: 'Ligar',
};

/** `T_EjercicioTipo.Codigo` → su mecánica. */
const skills = new Map(
  [...catalog('T_EjercicioTipo').matchAll(/\('(\w+)', '(\w+)', '/g)].map(
    ([, mechanic, code]) => [code, mechanic] as const,
  ),
);

const attempts = LESSON_MODULES.flatMap(({ id }) => {
  const sets = practiceSets(id);
  return (sets.length > 0 ? sets.map((set) => set.id) : [null]).flatMap((set) =>
    Array.from({ length: 30 }, (_, seed) => ({
      id,
      set,
      exercises: generatePractice(id, seed, set),
    })),
  );
});

it('todo ejercicio de la ruta dice qué practica, con la mecánica de su catálogo', () => {
  const seen = new Set<string>(Object.values(ROUND_SKILLS));
  for (const { skill, mechanic } of attempts.flatMap(({ exercises }) => exercises)) {
    expect([skill, skills.get(skill)]).toEqual([skill, MECHANICS[mechanic]]);
    seen.add(skill);
  }
  // Y no sobra ninguno: un código que nadie usa es una métrica siempre vacía.
  expect([...skills.keys()].filter((code) => !seen.has(code))).toEqual([]);
});

it('una posición practica siempre lo mismo, salga la semilla que salga', () => {
  const byPosition = new Map<string, string>();
  for (const { id, set, exercises } of attempts) {
    const ref: ActivityRef = { type: 'practice', module: id, set };
    for (const { position, skill } of exercises) {
      const key = `${activityCode(ref)}/${position}`;
      expect([key, byPosition.get(key) ?? skill]).toEqual([key, skill]);
      byPosition.set(key, skill);
    }
  }
});
