import { SessionRecord } from './records';

/**
 * Salir menos de esto no corta la sesión: el permiso del micrófono o mirar una
 * notificación también dejan la app en segundo plano un momento.
 */
export const SESSION_GAP_MS = 30_000;

/** ¿Lo que se hace ahora sigue siendo la misma sesión? */
export function continuesSession(session: SessionRecord, now: Date): boolean {
  const gap = now.getTime() - Date.parse(session.lastSeenAt);
  // Un salto atrás es que se cambió la hora del equipo: se empieza otra.
  return gap >= 0 && gap <= SESSION_GAP_MS;
}
