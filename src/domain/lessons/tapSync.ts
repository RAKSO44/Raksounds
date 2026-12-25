import { beatIntervalMs } from './tempo';

/**
 * Calificación de "toca al ritmo" (tap-sync). Compara los instantes de los
 * toques con los de los pulsos, todo en el MISMO reloj (ms).
 *
 * La precisión que se exige es la de alguien que empieza: se perdona la
 * latencia constante del equipo (auriculares Bluetooth, buffers de audio) y
 * solo se mira si cada toque cayó cerca de su golpe.
 */

export const TAP_RULES = {
  /** Desvío máximo para que un toque cuente para su golpe. */
  toleranceMs: 150,
  /** Hasta aquí el toque se considera "justo". */
  goodMs: 75,
  /**
   * Rango de latencia constante que se descuenta. El sonido sale del altavoz
   * DESPUÉS del instante programado, así que el usuario toca "tarde" por un
   * margen fijo que no es culpa suya. Hacia el lado temprano se perdona menos:
   * adelantarse sí es un error de pulso.
   */
  latency: { minMs: -60, maxMs: 250 },
  /** Proporción de toques que hay que acertar para superar el ejercicio. */
  passRatio: 0.75,
} as const;

export type BeatGrade = 'good' | 'ok' | 'miss';

export interface BeatJudgement {
  /** Desvío del toque respecto a su golpe (negativo = antes), ya sin la latencia. */
  readonly offsetMs: number;
  readonly grade: BeatGrade;
}

export interface TapJudgement {
  /** Un juicio por toque, en orden. */
  readonly beats: readonly BeatJudgement[];
  /** Toques dentro de la tolerancia de su golpe. */
  readonly hits: number;
  /** Latencia constante que se descontó. */
  readonly latencyMs: number;
  readonly passed: boolean;
}

function median(values: readonly number[]): number {
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 0 ? (sorted[middle - 1] + sorted[middle]) / 2 : sorted[middle];
}

/** Toques mínimos para estimar la latencia: con menos, una sola desviación la sesgaría. */
const MIN_TAPS_FOR_LATENCY = 3;

/** Golpe del pulso más cercano a `timeMs` (nunca antes del primero). */
function nearestBeat(timeMs: number, firstBeatMs: number, intervalMs: number): number {
  return Math.max(0, Math.round((timeMs - firstBeatMs) / intervalMs));
}

/**
 * Estima la latencia constante: la mediana del desvío de cada toque respecto a
 * su golpe (la mediana ignora un toque suelto muy desviado).
 */
export function estimateLatency(offsetsMs: readonly number[]): number {
  if (offsetsMs.length < MIN_TAPS_FOR_LATENCY) return 0;
  return Math.min(TAP_RULES.latency.maxMs, Math.max(TAP_RULES.latency.minMs, median(offsetsMs)));
}

/** El pulso (desde 0) en el que cae el toque número `n` de un ritmo que se repite. */
function targetBeat(n: number, sounding: readonly boolean[]): number {
  const beats = sounding.flatMap((sounds, beat) => (sounds ? [beat] : []));
  return Math.floor(n / beats.length) * sounding.length + beats[n % beats.length];
}

interface Reading {
  readonly beats: readonly BeatJudgement[];
  readonly latencyMs: number;
}

/**
 * Los toques, leídos como si el primero fuera la nota número `anchor`. Sin
 * `knownLatencyMs`, la latencia se mide contra las notas de ESA lectura.
 */
function judgeFrom(
  anchor: number,
  firstBeatMs: number,
  intervalMs: number,
  tapsMs: readonly number[],
  sounding: readonly boolean[],
  knownLatencyMs: number | null,
): Reading {
  const raw = tapsMs.map(
    (tap, i) => tap - (firstBeatMs + targetBeat(anchor + i, sounding) * intervalMs),
  );
  const latencyMs = knownLatencyMs ?? estimateLatency(raw);
  const beats = raw.map((offset): BeatJudgement => {
    const offsetMs = Math.round(offset - latencyMs);
    if (Math.abs(offsetMs) > TAP_RULES.toleranceMs) return { offsetMs, grade: 'miss' };
    return { offsetMs, grade: Math.abs(offsetMs) <= TAP_RULES.goodMs ? 'good' : 'ok' };
  });
  return { beats, latencyMs };
}

function hitsOf(beats: readonly BeatJudgement[]): number {
  return beats.filter((beat) => beat.grade !== 'miss').length;
}

function totalDeviation(beats: readonly BeatJudgement[]): number {
  return beats.reduce((sum, beat) => sum + Math.abs(beat.offsetMs), 0);
}

/**
 * Califica toques sobre un pulso que suena sin parar (el golpe `n` suena en
 * `firstBeatMs + n × intervalo`). El usuario empieza cuando quiere, así que no
 * hay golpe "primero": cada toque debe caer en el golpe SIGUIENTE al del
 * anterior. Saltarse un golpe desplaza los que vienen y cuentan como fallo.
 *
 * El golpe de partida es el del primer toque, pero se prueban también sus
 * vecinos: si justo el primer toque se desvió, manda la secuencia entera.
 *
 * `sounding` dice en qué pulsos de cada compás se toca (en todos, si no se
 * dice): tocar en un silencio corre los que vienen, igual que saltarse un golpe.
 *
 * Con `everyNote` (ritmos con corcheas), además, ninguna nota del compás puede fallarse en todas sus
 * vueltas: eso no es un descuido, es que esa nota no se está leyendo bien (la
 * corchea que entra antes de tiempo porque no se contó el puntillo).
 */
export function judgeTapsOnPulse(
  firstBeatMs: number,
  bpm: number,
  tapsMs: readonly number[],
  sounding: readonly boolean[] = [true],
  { everyNote = false }: { everyNote?: boolean } = {},
): TapJudgement {
  if (tapsMs.length === 0 || !sounding.includes(true))
    return { beats: [], hits: 0, latencyMs: 0, passed: false };
  const intervalMs = beatIntervalMs(bpm);
  const notes = sounding.filter(Boolean).length;

  // La latencia se mide contra el golpe más cercano. Con corcheas no sirve: un
  // altavoz Bluetooth se retrasa más de medio sitio y el más cercano ya es el
  // siguiente. Ahí se mide contra las notas del ritmo, que al ser desiguales no
  // dejan confundir una lectura con otra.
  const latency = everyNote
    ? null
    : estimateLatency(
        tapsMs.map(
          (tap) => tap - (firstBeatMs + nearestBeat(tap, firstBeatMs, intervalMs) * intervalMs),
        ),
      );
  const read = (anchorNote: number) =>
    judgeFrom(anchorNote, firstBeatMs, intervalMs, tapsMs, sounding, latency);

  const firstBeat = nearestBeat(tapsMs[0] - (latency ?? 0), firstBeatMs, intervalMs);
  // La primera nota desde el pulso del primer toque.
  const bar = Math.floor(firstBeat / sounding.length);
  const before = sounding.slice(0, firstBeat % sounding.length).filter(Boolean).length;
  const start = bar * notes + before;
  let anchor = start;
  let best = read(start);
  for (const other of [start - 1, start + 1]) {
    if (other < 0) continue;
    const candidate = read(other);
    const more = hitsOf(candidate.beats) - hitsOf(best.beats);
    if (more > 0 || (more === 0 && totalDeviation(candidate.beats) < totalDeviation(best.beats))) {
      best = candidate;
      anchor = other;
    }
  }

  const { beats, latencyMs } = best;
  const hits = hitsOf(beats);
  const heardNotes = new Set(
    beats.flatMap(({ grade }, i) => (grade === 'miss' ? [] : [(anchor + i) % notes])),
  );
  return {
    beats,
    hits,
    latencyMs,
    passed:
      hits >= Math.ceil(tapsMs.length * TAP_RULES.passRatio) &&
      (!everyNote || heardNotes.size === Math.min(notes, tapsMs.length)),
  };
}
