/** Contraparte web de `sessionStorage.ts`: MMKV no existe en el navegador. */
export const sessionStorage = {
  getItem: (key: string): string | null => localStorage.getItem(key),
  setItem: (key: string, value: string): void => localStorage.setItem(key, value),
  removeItem: (key: string): void => localStorage.removeItem(key),
};
