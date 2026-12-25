import { figureById, noteItem, QUARTER_UNITS, sounds } from '../../rhythm';
import { FIGURE_DEMO_BPM, itemsClip } from '../figureTheory';
import { beatIntervalMs } from '../tempo';

/** Lo que dura el sonido de las figuras (`scripts/build-figure-tone.mjs`). */
const TONE_MS = 6000;

describe('la nota más larga cabe en el sonido de las figuras', () => {
  it('una redonda, con la negra de pulso', () => {
    expect(
      figureById('whole').units * (beatIntervalMs(FIGURE_DEMO_BPM) / QUARTER_UNITS),
    ).toBeLessThan(TONE_MS);
  });

  it('un compás entero de 6/8, con la corchea de pulso', () => {
    const items = [{ ...noteItem('half'), dotted: true }];
    expect(sounds(items)).toHaveLength(1);
    const clip = itemsClip(items, { pulseUnits: 2 });
    if (clip.kind !== 'rhythm') throw new Error('es un ritmo');
    expect(clip.notes[0].durationMs).toBeCloseTo(5000);
    expect(clip.notes[0].durationMs).toBeLessThan(TONE_MS);
  });
});
