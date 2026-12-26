import { ScaleRecord } from './records';

/**
 * Más tiempo entre dos notas ya no es estudiar la escala: es haberla dejado. La
 * siguiente nota empieza otra práctica y la pausa no se cuenta.
 */
export const SCALE_PAUSE_MS = 30_000;

/** Lo que suena en la Librería, con la sesión en la que suena. */
export type PlayedScale = Pick<ScaleRecord, 'scale' | 'root' | 'sessionId'>;

/**
 * Suma una nota a la práctica en curso, o empieza otra si cambió la escala, la
 * nota base o la sesión, o si pasó demasiado tiempo. La duración va de la
 * primera nota a la última: tener la pantalla abierta no es practicar.
 */
export function addScaleNote(
  current: ScaleRecord | null,
  played: PlayedScale,
  now: Date,
  createId: () => string,
): ScaleRecord {
  if (
    current !== null &&
    current.scale === played.scale &&
    current.root === played.root &&
    current.sessionId === played.sessionId
  ) {
    const durationMs = now.getTime() - Date.parse(current.startedAt);
    const pause = durationMs - current.durationMs;
    if (pause >= 0 && pause <= SCALE_PAUSE_MS) {
      return { ...current, notes: current.notes + 1, durationMs };
    }
  }
  return { ...played, id: createId(), notes: 1, durationMs: 0, startedAt: now.toISOString() };
}
