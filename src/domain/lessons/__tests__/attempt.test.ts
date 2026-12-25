import { attemptResult } from '../attempt';

describe('resultado de un intento', () => {
  it('lo corregido en el momento cuenta como resuelto, no como acierto a la primera', () => {
    const result = attemptResult(10, { correct: 7, failed: [2, 5, 9], corrected: [5] });
    expect(result).toEqual({ score: 7, pending: [2, 9], gained: 0, solved: 8, passed: true });
  });

  it('por debajo del 80 % no se aprueba', () => {
    expect(attemptResult(10, { correct: 7, failed: [2, 5, 9], corrected: [] }).passed).toBe(false);
  });

  it('un repaso suma lo que faltaba y conserva los aciertos del intento', () => {
    const review = { positions: [2, 5, 9], score: 7, pending: [2, 9] };
    const result = attemptResult(10, { correct: 2, failed: [9], corrected: [] }, review);
    expect(result).toEqual({ score: 7, pending: [9], gained: 1, solved: 9, passed: true });
  });

  it('volver a fallar en el repaso algo ya corregido no lo quita', () => {
    const review = { positions: [2, 5], score: 8, pending: [2] };
    const result = attemptResult(10, { correct: 1, failed: [5], corrected: [] }, review);
    expect(result.pending).toEqual([]);
    expect(result.solved).toBe(10);
  });

  it('lo pendiente que no entró en el repaso sigue pendiente', () => {
    const review = { positions: [2], score: 8, pending: [2, 7] };
    expect(attemptResult(10, { correct: 1, failed: [], corrected: [] }, review).pending).toEqual([
      7,
    ]);
  });
});
