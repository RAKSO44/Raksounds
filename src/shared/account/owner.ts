import { useAccountStore } from './accountStore';

/** De quién es lo que se guarda: el Id de la cuenta, o `null` sin cuenta. */
export type Owner = string | null;

/**
 * Vive en memoria a propósito: en web, otra pestaña puede cerrar la sesión, y
 * esta no debe empezar a escribir en un cajón que no es el que tiene cargado.
 */
let owner: Owner = useAccountStore.getState().profile?.userId ?? null;

const listeners = new Set<() => void>();

export function currentOwner(): Owner {
  return owner;
}

/** Avisa cuando se entra o se sale de una cuenta, ya con el dueño nuevo. */
export function onOwnerChange(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

useAccountStore.subscribe(({ profile }) => {
  const next = profile?.userId ?? null;
  if (next === owner) return;
  owner = next;
  listeners.forEach((listener) => listener());
});
