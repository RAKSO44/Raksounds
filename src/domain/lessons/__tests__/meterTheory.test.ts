import { clipDurationMs, meterPulseClip } from '..';

describe('meterPulseClip', () => {
  it('un golpe por pulso, acentuado por compás, con la negra como tempo', () => {
    const clip = meterPulseClip({ beats: 4, beatFigure: 'quarter' }, 2, 60);
    if (clip.kind !== 'rhythm') throw new Error('clip de ritmo');
    expect(clip.notes).toEqual([]);
    expect(clip.beatsPerBar).toBe(4);
    expect(clip.pulseOnsetsMs).toEqual([0, 1000, 2000, 3000, 4000, 5000, 6000, 7000]);
    expect(clipDurationMs(clip)).toBe(8000);
  });

  it('el denominador se oye: 4/8 va el doble de rápido que 4/4 y 4/2 la mitad', () => {
    const eighths = meterPulseClip({ beats: 4, beatFigure: 'eighth' }, 1, 60);
    const halves = meterPulseClip({ beats: 4, beatFigure: 'half' }, 1, 60);
    if (eighths.kind !== 'rhythm' || halves.kind !== 'rhythm') throw new Error('clip de ritmo');
    expect(eighths.pulseOnsetsMs).toEqual([0, 500, 1000, 1500]);
    expect(clipDurationMs(eighths)).toBe(2000);
    expect(halves.pulseOnsetsMs).toEqual([0, 2000, 4000, 6000]);
  });
});
