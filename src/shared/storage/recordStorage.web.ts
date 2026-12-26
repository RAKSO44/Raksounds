import type { RecordStorage } from './recordStorage';

/** `localStorage` es uno solo para toda la web: el prefijo separa estos registros. */
const PREFIX = 'raksound-usage/';

export const usageStorage: RecordStorage = {
  get: (key) => localStorage.getItem(PREFIX + key),
  set: (key, value) => {
    try {
      localStorage.setItem(PREFIX + key, value);
    } catch {
      // El navegador se quedó sin espacio (unos 5 MB) o no deja guardar: se
      // pierde una métrica, nunca la práctica que el usuario está haciendo.
    }
  },
  remove: (key) => localStorage.removeItem(PREFIX + key),
  keys: () =>
    Object.keys(localStorage)
      .filter((key) => key.startsWith(PREFIX))
      .map((key) => key.slice(PREFIX.length)),
};
