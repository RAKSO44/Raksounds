import { INSTRUMENTS } from '../instruments';

// El proyecto no incluye los tipos de Node: se declara solo lo que se usa.
const { readFileSync } = jest.requireActual<{
  readFileSync: (path: string, encoding: 'utf8') => string;
}>('fs');

it('son justo los del catálogo de la base, con el mismo nombre y orden', () => {
  const sql = readFileSync('supabase/migrations/20261225110200_T_Instrumento_Create.sql', 'utf8');
  const rows = [...sql.matchAll(/\('(\w+)', '([^']+)', 'No Aplica', \d+/g)];
  expect(rows.map(([, code, name]) => ({ code, name }))).toEqual(INSTRUMENTS);
});
