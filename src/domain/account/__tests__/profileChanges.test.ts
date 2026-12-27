import { Profile } from '../account';
import { hasProfileChanges } from '../profileChanges';

const SAVED: Profile = {
  userId: 'ana-id',
  email: 'ana@correo.com',
  username: 'ana',
  firstName: 'Ana',
  lastName: '',
  instruments: ['Voz', 'Bajo'],
};

describe('hasProfileChanges', () => {
  it('sin cambios no hay nada que guardar, aunque los instrumentos vengan en otro orden', () => {
    expect(hasProfileChanges(SAVED, 'ana', SAVED)).toBe(false);
    expect(hasProfileChanges(SAVED, 'ana', { ...SAVED, instruments: ['Bajo', 'Voz'] })).toBe(false);
  });

  it('detecta un cambio en cualquier dato', () => {
    expect(hasProfileChanges(SAVED, 'beto', SAVED)).toBe(true);
    expect(hasProfileChanges(SAVED, 'ana', { ...SAVED, firstName: '' })).toBe(true);
    expect(hasProfileChanges(SAVED, 'ana', { ...SAVED, lastName: 'Díaz' })).toBe(true);
    expect(hasProfileChanges(SAVED, 'ana', { ...SAVED, instruments: ['Voz'] })).toBe(true);
    expect(hasProfileChanges(SAVED, 'ana', { ...SAVED, instruments: ['Voz', 'Piano'] })).toBe(true);
  });
});
