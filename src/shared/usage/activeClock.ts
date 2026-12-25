/**
 * Un reloj que se para mientras la app no está en pantalla: con él se mide
 * cuánto se tarda, para que bloquear el teléfono a mitad de un ejercicio no
 * parezca una hora pensando la respuesta.
 */
let pausedAt: number | null = null;
let pausedMs = 0;

/** Milisegundos de este reloj. Solo sirve para restar dos lecturas. */
export function activeNow(): number {
  return (pausedAt ?? Date.now()) - pausedMs;
}

export function pauseActiveClock(): void {
  pausedAt ??= Date.now();
}

export function resumeActiveClock(): void {
  if (pausedAt === null) return;
  pausedMs += Date.now() - pausedAt;
  pausedAt = null;
}
