// @ts-check
/**
 * Genera el sonido de las FIGURAS (assets/audio/figure/G4.flac): el golpe del
 * piano con un órgano que lo sostiene.
 *
 *     node scripts/build-figure-tone.mjs [midi organo.wav salida.flac semitonos]
 *
 * Por qué no el piano solo: se apaga. A 72 BPM una redonda dura 3,3 s y el
 * piano ya no se oye desde el segundo pulso, así que no se sabía si la figura
 * seguía. El piano marca dónde EMPIEZA cada nota y el órgano dice que SIGUE.
 *
 * Por qué SOL4: se compararon SOL4, LA4, SI♭4, DO5 y RE5 al mismo nivel. SOL4 es
 * la más cálida, la que tiene el golpe más nítido y deja despejada la zona del
 * metrónomo. Órgano y piano salen de su FA♯4 grabado, subido un semitono.
 *
 * Los niveles se fijan por SONORIDAD (filtro K, ventana de 125 ms) y no por
 * pico, contra los golpes del metrónomo, que están entre -24 dB (el fuerte) y
 * -31 dB (los débiles): la nota queda en medio y no los tapa.
 */
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SAMPLE_RATE = 44100;
const NOTE_NAMES = ['C', 'Cs', 'D', 'Ds', 'E', 'F', 'Fs', 'G', 'Gs', 'A', 'As', 'B'];

const midi = Number(process.argv[2] ?? 67);
const organFile = process.argv[3] ?? join(ROOT, 'assets/audio/organ/Fs4.flac');
const outFile = process.argv[4] ?? join(ROOT, 'assets/audio/figure/G4.flac');
/** Semitonos que se mueve la grabación del órgano para llegar a la nota. */
const organShift = Number(process.argv[5] ?? 1);

/** Ganancia del bus del piano (`MASTER_GAIN`): lo que se mide es lo que sale. */
const MASTER_GAIN = 0.45;
/** Sonoridad (dB) de la nota al sostenerse y en su golpe, ya con esa ganancia. */
const SUSTAIN_LEVEL_DB = -29;
const ATTACK_LEVEL_DB = -26;
/** La nota más larga de la app dura 5 s (la blanca con puntillo del 6/8). */
const DURATION_S = 6;
const TAIL_FADE_S = 0.1;
/** El órgano entra por debajo del golpe, no a la vez: el ataque es del piano. */
const ORGAN_FADE_IN_S = 0.06;
const PRE_ROLL_S = 0.002;

const bundled = join(ROOT, 'node_modules/ffmpeg-static/ffmpeg.exe');
const ffmpeg = process.env.FFMPEG_PATH ?? (existsSync(bundled) ? bundled : 'ffmpeg');

/** @param {string} file @param {number} [semitones] */
function decode(file, semitones = 0) {
  const rate = Math.round(SAMPLE_RATE * 2 ** (semitones / 12));
  const pcm = execFileSync(
    ffmpeg,
    ['-loglevel', 'error', '-i', file]
      .concat(['-af', `aresample=${SAMPLE_RATE},asetrate=${rate},aresample=${SAMPLE_RATE}`])
      .concat(['-ac', '1', '-f', 'f32le', '-']),
    { maxBuffer: 64 * 1024 * 1024 },
  );
  return new Float32Array(pcm.buffer.slice(pcm.byteOffset, pcm.byteOffset + pcm.length));
}

/** @param {Float32Array} x @param {number[]} b @param {number[]} a */
function biquad(x, b, a) {
  const y = new Float32Array(x.length);
  let [x1, x2, y1, y2] = [0, 0, 0, 0];
  for (let i = 0; i < x.length; i += 1) {
    const v = (b[0] * x[i] + b[1] * x1 + b[2] * x2 - a[1] * y1 - a[2] * y2) / a[0];
    [x2, x1, y2, y1] = [x1, x[i], y1, v];
    y[i] = v;
  }
  return y;
}

/** Sonoridad en el tiempo: filtro K (ITU-R BS.1770) y media de 125 ms. @param {Float32Array} x */
function loudness(x) {
  let k = Math.tan((Math.PI * 1681.97) / SAMPLE_RATE);
  const gain = 10 ** (4 / 20);
  const mid = gain ** 0.4997;
  const q = 0.7072;
  const shelf = biquad(
    x,
    [gain + (mid * k) / q + k * k, 2 * (k * k - gain), gain - (mid * k) / q + k * k],
    [1 + k / q + k * k, 2 * (k * k - 1), 1 - k / q + k * k],
  );
  k = Math.tan((Math.PI * 38.13) / SAMPLE_RATE);
  const norm = 1 + k / 0.5003 + k * k;
  const weighted = biquad(
    shelf,
    [1, -2, 1],
    [1, (2 * (k * k - 1)) / norm, (1 - k / 0.5003 + k * k) / norm],
  );
  const step = 1 - Math.exp(-1 / (0.125 * SAMPLE_RATE));
  let power = 0;
  return weighted.map((v) => {
    power += step * (v * v - power);
    return 10 * Math.log10(power * MASTER_GAIN ** 2 + 1e-12);
  });
}

/** @param {Float32Array} x @param {number} from @param {number} to */
const rms = (x, from, to) =>
  Math.sqrt(x.subarray(from, to).reduce((sum, v) => sum + v * v, 0) / (to - from));

/** El órgano desde que suena de verdad, sin el aire de la grabación. @param {Float32Array} x */
function fromAttack(x) {
  const steady = rms(x, SAMPLE_RATE, 2 * SAMPLE_RATE);
  let start = 0;
  while (rms(x, start, start + 220) < steady * 0.2) start += 44;
  return x.subarray(Math.max(0, start - Math.round(PRE_ROLL_S * SAMPLE_RATE)));
}

const pianoName = `${NOTE_NAMES[midi % 12]}${Math.floor(midi / 12) - 1}`;
const piano = decode(join(ROOT, `assets/audio/piano-chromatic/${pianoName}.flac`));
const organ = fromAttack(decode(organFile, organShift));
const length = DURATION_S * SAMPLE_RATE;
if (organ.length < length) throw new Error('El órgano dura menos que la nota más larga');

/** @param {number} pianoGain @param {number} organGain */
function mix(pianoGain, organGain) {
  return Float32Array.from({ length }, (_, i) => {
    const enter = Math.min(1, i / (ORGAN_FADE_IN_S * SAMPLE_RATE));
    const leave = Math.min(1, (length - 1 - i) / (TAIL_FADE_S * SAMPLE_RATE));
    return (piano[i] * pianoGain + organ[i] * organGain * enter) * leave;
  });
}

const peakLevel = (/** @type {Float32Array} */ x) =>
  loudness(x.slice(0, SAMPLE_RATE / 2)).reduce((max, v) => Math.max(max, v), -Infinity);

const steady = loudness(organ.slice(0, 3 * SAMPLE_RATE)).subarray(SAMPLE_RATE);
const steadyDb = steady.reduce((sum, v) => sum + v, 0) / steady.length;
const organGain = 10 ** ((SUSTAIN_LEVEL_DB - steadyDb) / 20);

// Dos ondas de la misma altura se suman o se cancelan según su fase: con la
// equivocada queda un bache justo tras el golpe. Se prueba cuál suma.
const early = [Math.round(0.08 * SAMPLE_RATE), Math.round(0.35 * SAMPLE_RATE)];
const phase = [1, -1]
  .map((sign) => ({ sign, level: rms(mix(1, sign * organGain), early[0], early[1]) }))
  .sort((a, b) => b.level - a.level)[0].sign;

// El golpe, por bisección: cuánto piano hace falta para llegar a su nivel.
let [low, high] = [0, 4];
for (let i = 0; i < 14; i += 1) {
  const middle = (low + high) / 2;
  if (peakLevel(mix(middle, phase * organGain)) < ATTACK_LEVEL_DB) low = middle;
  else high = middle;
}
const result = mix(low, phase * organGain);

mkdirSync(dirname(outFile), { recursive: true });
execFileSync(
  ffmpeg,
  [
    '-loglevel',
    'error',
    '-y',
    '-f',
    'f32le',
    '-ar',
    String(SAMPLE_RATE),
    '-ac',
    '1',
    '-i',
    '-',
  ].concat(['-c:a', 'flac', '-sample_fmt', 's16', '-compression_level', '12', outFile]),
  { input: Buffer.from(result.buffer) },
);

const levels = loudness(result);
const at = [0.1, 0.2, 0.3, 0.5, 1, 2, 3.3, 5]
  .map((t) => `${t}s ${levels[Math.round(t * SAMPLE_RATE)].toFixed(1)}`)
  .join('  ');
console.log(
  `${pianoName}: golpe ${peakLevel(result).toFixed(1)} dB | ${at} | piano x${low.toFixed(2)}`,
);
