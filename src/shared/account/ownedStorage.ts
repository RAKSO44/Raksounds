import type { StateStorage } from 'zustand/middleware';

import { mmkvStorage } from '@/shared/storage';

import { currentOwner, onOwnerChange, Owner } from './owner';

/** Sin cuenta, la clave de siempre: el progreso anterior al login sigue en su sitio. */
const keyOf = (name: string, owner: Owner) => (owner === null ? name : `${name}@${owner}`);

/** Un cajón por cuenta y otro sin cuenta, para los stores que guardan progreso. */
export const ownedStorage: StateStorage = {
  getItem: (name) => mmkvStorage.getItem(keyOf(name, currentOwner())),
  setItem: (name, value) => mmkvStorage.setItem(keyOf(name, currentOwner()), value),
  removeItem: (name) => mmkvStorage.removeItem(keyOf(name, currentOwner())),
};

/**
 * `merge` de `persist` para un store con dueño: parte siempre de vacío. El de
 * fábrica conserva lo que hay en memoria, que al cambiar de cuenta es de otro.
 */
export function mergeOwned<S extends object>(empty: Partial<S>) {
  return (saved: unknown, current: S): S => ({
    ...current,
    ...empty,
    // Lo escribió este mismo store con `partialize`; `undefined` si no hay nada.
    ...(saved as Partial<S> | undefined),
  });
}

interface OwnedStore {
  persist: { rehydrate: () => unknown; getOptions: () => { name?: string } };
}

/** Las claves de los stores con dueño. */
const names = new Set<string>();

/** Carga el cajón que toque cada vez que cambia el dueño. */
export function followOwner(store: OwnedStore): void {
  const { name } = store.persist.getOptions();
  if (name !== undefined) names.add(name);
  onOwnerChange(() => void store.persist.rehydrate());
}

/** Lo que un store guardó sin cuenta, o `null` si nada. */
export function readAnonymous<S>(name: string): S | null {
  const raw = mmkvStorage.getItem(keyOf(name, null));
  // Lo escribió `persist` en ese mismo store: `{ state, version }`.
  return typeof raw === 'string' ? (JSON.parse(raw) as { state: S }).state : null;
}

export function clearAnonymous(name: string): void {
  mmkvStorage.removeItem(keyOf(name, null));
}

/** Borra el cajón de una cuenta que ya no está abierta, cuando todo está en el servidor. */
export function dropDrawer(owner: string): void {
  if (owner === currentOwner()) return;
  names.forEach((name) => mmkvStorage.removeItem(keyOf(name, owner)));
}
