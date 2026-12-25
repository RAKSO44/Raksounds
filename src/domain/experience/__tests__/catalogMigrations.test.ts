import { seedCatalogs } from '../catalogs';
import { EMPTY_DATABASE } from '../tables';

/**
 * La app y Supabase se entienden por `Codigo`. Si se añade una lección o un
 * nivel sin su migración, el servidor no lo reconocería al sincronizar.
 */
const MIGRATIONS = 'supabase/migrations';
// El proyecto no incluye los tipos de Node: se declara solo lo que se usa.
const { readdirSync, readFileSync } = jest.requireActual<{
  readdirSync: (path: string) => string[];
  readFileSync: (path: string, encoding: 'utf8') => string;
}>('fs');
const inserts = readdirSync(MIGRATIONS)
  .map((file) => readFileSync(`${MIGRATIONS}/${file}`, 'utf8'))
  .flatMap((sql) => sql.match(/INSERT INTO catalogo\."T_\w+"[\s\S]*?;/g) ?? []);

const database = seedCatalogs(EMPTY_DATABASE, '2026-12-25T00:00:00.000Z');

test.each([
  'T_Seccion',
  'T_ActividadTipo',
  'T_ActividadGrupo',
  'T_Actividad',
  'T_ExperienciaConcepto',
] as const)('todo código de %s está en las migraciones', (table) => {
  const sql = inserts.filter((insert) => insert.startsWith(`INSERT INTO catalogo."${table}"`));
  const missing = database[table]
    .map((row) => row.Codigo)
    .filter((code) => !sql.some((insert) => insert.includes(`'${code}'`)));
  expect(missing).toEqual([]);
});
