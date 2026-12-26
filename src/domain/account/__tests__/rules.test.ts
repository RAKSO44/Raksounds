import { isValidEmail, passwordProblem, pauseSeconds, usernameProblem } from '../rules';

test.each([
  ['ana', null],
  ['ana.diaz_2', null],
  ['a'.repeat(20), null],
  ['an', 'length'],
  ['a'.repeat(21), 'length'],
  ['', 'length'],
  ['josé', 'characters'],
  ['Ana', 'characters'],
  ['ana diaz', 'characters'],
  ['ana@x', 'characters'],
  ['.ana', 'edges'],
  ['ana_', 'edges'],
  ['123', 'letter'],
])('nombre de usuario %j → %s', (username, problem) => {
  expect(usernameProblem(username)).toBe(problem);
});

test.each([
  ['12345', 'short'],
  ['123456', null],
  ['a'.repeat(72), null],
  ['a'.repeat(73), 'long'],
  // 40 letras, pero 80 bytes.
  ['ñ'.repeat(40), 'long'],
])('contraseña %j → %s', (password, problem) => {
  expect(passwordProblem(password)).toBe(problem);
});

test('la pausa crece con los fallos seguidos', () => {
  expect([1, 4, 5, 6, 7, 8, 20].map(pauseSeconds)).toEqual([0, 0, 60, 300, 900, 3600, 3600]);
});

test('un correo necesita dominio', () => {
  expect(['a@b.co', 'a@b', 'a b@c.co', 'ab.co'].map(isValidEmail)).toEqual([
    true,
    false,
    false,
    false,
  ]);
});
