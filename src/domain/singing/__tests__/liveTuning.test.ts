import { PitchFrame } from '../../pitch';
import {
  heldFraction,
  isSilenceExpired,
  LIVE_TUNING_START,
  liveTuningCue,
  LiveTuningState,
  stepLiveTuning,
} from '../liveTuning';

const FRAME_MS = 50;
const TARGET = 67;

/** Aplica `ms` de una altura fija (o de silencio) sobre un estado. */
function run(state: LiveTuningState, midi: number | null, ms: number): LiveTuningState {
  return runFrames(state, Array(ms / FRAME_MS).fill(midi));
}

function runFrames(state: LiveTuningState, midis: readonly (number | null)[]): LiveTuningState {
  return midis.reduce<LiveTuningState>((current, midi) => {
    const frame: PitchFrame = { timeMs: 0, durationMs: FRAME_MS, midi };
    return stepLiveTuning(current, frame, TARGET);
  }, state);
}

describe('stepLiveTuning', () => {
  it('se completa tras 1,5 s afinado, no antes', () => {
    const almost = run(LIVE_TUNING_START, TARGET, 1450);
    expect(heldFraction(almost)).toBeLessThan(1);
    expect(heldFraction(run(almost, TARGET, 50))).toBe(1);
  });

  it('vale en cualquier octava', () => {
    expect(heldFraction(run(LIVE_TUNING_START, TARGET - 12, 1500))).toBe(1);
  });

  it('desafinado no acumula y dice hacia dónde corregir', () => {
    const low = run(LIVE_TUNING_START, TARGET - 0.4, 2000);
    expect(low.heldMs).toBe(0);
    expect(liveTuningCue(low)).toBe('higher');
    expect(liveTuningCue(run(LIVE_TUNING_START, TARGET + 2, 500))).toBe('lower');
    expect(liveTuningCue(LIVE_TUNING_START)).toBe('sing');
    expect(liveTuningCue(run(LIVE_TUNING_START, TARGET, 500))).toBe('hold');
  });

  it('un corte breve pausa la cuenta; uno largo la reinicia', () => {
    const held = run(LIVE_TUNING_START, TARGET, 1000);
    expect(run(held, null, 200).heldMs).toBe(1000);
    expect(run(held, null, 250).heldMs).toBe(0);
  });

  it('irse de la nota reinicia la cuenta', () => {
    const held = run(LIVE_TUNING_START, TARGET, 1000);
    expect(run(held, TARGET + 1, 600).heldMs).toBe(0);
  });

  it('un vibrato centrado en la nota cuenta como afinado', () => {
    // 5 ciclos por segundo, ±45 cents: la mitad de los cuadros sale de la zona.
    const vibrato = Array.from(
      { length: 40 },
      (_, i) => TARGET + 0.45 * Math.sin((2 * Math.PI * 5 * i * FRAME_MS) / 1000),
    );
    expect(heldFraction(runFrames(LIVE_TUNING_START, vibrato))).toBe(1);
  });

  it('caduca tras 8 s sin voz, y cantar reinicia ese plazo', () => {
    expect(isSilenceExpired(run(LIVE_TUNING_START, null, 7950))).toBe(false);
    expect(isSilenceExpired(run(LIVE_TUNING_START, null, 8000))).toBe(true);
    const sung = run(run(LIVE_TUNING_START, null, 7000), TARGET, 100);
    expect(isSilenceExpired(run(sung, null, 2000))).toBe(false);
  });
});
