import { createMMKV } from 'react-native-mmkv';

/** Dónde guarda Supabase la sesión: solo en este dispositivo, aparte de los ajustes. */
const storage = createMMKV({ id: 'raksound-session' });

export const sessionStorage = {
  getItem: (key: string): string | null => storage.getString(key) ?? null,
  setItem: (key: string, value: string): void => storage.set(key, value),
  removeItem: (key: string): void => {
    storage.remove(key);
  },
};
