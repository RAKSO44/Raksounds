import { createMMKV } from 'react-native-mmkv';

/** Registros sueltos, cada uno en su clave: guardar uno no reescribe los demás. */
export interface RecordStorage {
  readonly get: (key: string) => string | null;
  readonly set: (key: string, value: string) => void;
  readonly remove: (key: string) => void;
  readonly keys: () => readonly string[];
}

/** Aparte de los ajustes: crece con el uso y un día se subirá y se vaciará. */
const storage = createMMKV({ id: 'raksound-usage' });

export const usageStorage: RecordStorage = {
  get: (key) => storage.getString(key) ?? null,
  set: (key, value) => storage.set(key, value),
  remove: (key) => storage.remove(key),
  keys: () => storage.getAllKeys(),
};
