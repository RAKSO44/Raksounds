import { PitchFrame } from '../pitch';
import { centsBetween, IN_TUNE_CENTS } from './singingEvaluation';

/**
 * Reintento guiado: la aguja sigue a la voz, como en un afinador, y la nota se
 * da por corregida al mantenerla afinada un rato seguido.
 *
 * Es un reductor puro: recibe el estado y un cuadro de altura y devuelve el
 * estado siguiente. Igual que la calificación, ignora la octava.
 */
export const LIVE_TUNING_RULES = {
  /** Lo que hay que mantener la nota afinada, seguido. */
  holdMs: 1500,
  /**
   * La aguja muestra la mediana de este tiempo. El vibrato oscila unas 5–6
   * veces por segundo: con algo más de un ciclo se lee su centro y no la
   * oscilación, que sacaría de la zona a una nota bien cantada.
   */
  smoothingMs: 250,
  /** Un corte o desvío más corto que esto pausa la cuenta en vez de reiniciarla. */
  graceMs: 200,
  /** Sin voz durante este tiempo, el reintento se cierra solo. */
  silenceTimeoutMs: 8000,
} as const;

interface RecentPitch {
  readonly cents: number;
  readonly durationMs: number;
}

export interface LiveTuningState {
  readonly recent: readonly RecentPitch[];
  /** Desviación suavizada respecto a la nota pedida; `null` si no hay voz. */
  readonly centsOff: number | null;
  /** Tiempo afinado que se lleva acumulado. */
  readonly heldMs: number;
  /** Tiempo seguido fuera de la zona afinada (o sin voz). */
  readonly offMs: number;
  readonly silentMs: number;
}

export const LIVE_TUNING_START: LiveTuningState = {
  recent: [],
  centsOff: null,
  heldMs: 0,
  offMs: 0,
  silentMs: 0,
};

function median(values: readonly number[]): number {
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 1 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
}

/** Los cuadros más recientes que caben en la ventana de suavizado. */
function recentWindow(pitches: readonly RecentPitch[]): readonly RecentPitch[] {
  let total = 0;
  let start = pitches.length;
  while (start > 0 && total + pitches[start - 1].durationMs <= LIVE_TUNING_RULES.smoothingMs) {
    start -= 1;
    total += pitches[start].durationMs;
  }
  // Con bloques más largos que la ventana queda, al menos, el último.
  return pitches.slice(Math.min(start, pitches.length - 1));
}

export function stepLiveTuning(
  state: LiveTuningState,
  frame: PitchFrame,
  targetMidi: number,
): LiveTuningState {
  const { midi, durationMs } = frame;

  if (midi === null) {
    const offMs = state.offMs + durationMs;
    const silentMs = state.silentMs + durationMs;
    return offMs > LIVE_TUNING_RULES.graceMs
      ? { ...LIVE_TUNING_START, offMs, silentMs }
      : { ...state, offMs, silentMs };
  }

  const recent = recentWindow([
    ...state.recent,
    { cents: centsBetween(midi, targetMidi), durationMs },
  ]);
  const centsOff = median(recent.map((pitch) => pitch.cents));

  if (Math.abs(centsOff) <= IN_TUNE_CENTS) {
    return { recent, centsOff, heldMs: state.heldMs + durationMs, offMs: 0, silentMs: 0 };
  }
  const offMs = state.offMs + durationMs;
  const heldMs = offMs > LIVE_TUNING_RULES.graceMs ? 0 : state.heldMs;
  return { recent, centsOff, heldMs, offMs, silentMs: 0 };
}

/** Parte del tiempo ya mantenida, en [0, 1]: con 1 la nota queda corregida. */
export function heldFraction(state: LiveTuningState): number {
  return Math.min(1, state.heldMs / LIVE_TUNING_RULES.holdMs);
}

export function isSilenceExpired(state: LiveTuningState): boolean {
  return state.silentMs >= LIVE_TUNING_RULES.silenceTimeoutMs;
}

/** Qué tiene que hacer la voz ahora mismo. */
export type LiveTuningCue = 'sing' | 'higher' | 'lower' | 'hold';

export function liveTuningCue({ centsOff }: LiveTuningState): LiveTuningCue {
  if (centsOff === null) return 'sing';
  if (Math.abs(centsOff) <= IN_TUNE_CENTS) return 'hold';
  return centsOff < 0 ? 'higher' : 'lower';
}
