import { completeTheory, EMPTY_PROGRESS, mergeProgress, recordPractice, recordSet } from '..';

const EARLY = '2026-12-20T10:00:00.000Z';
const LATE = '2026-12-24T10:00:00.000Z';

describe('mergeProgress', () => {
  it('lo completado en cualquiera queda completado, con la primera fecha', () => {
    const mine = { notes: completeTheory(EMPTY_PROGRESS, LATE) };
    const added = {
      notes: recordPractice(completeTheory(EMPTY_PROGRESS, EARLY), 14, 15, EARLY),
      pulse: completeTheory(EMPTY_PROGRESS, EARLY),
    };
    const merged = mergeProgress(mine, added);
    expect(merged.notes).toMatchObject({
      theoryCompletedAt: EARLY,
      practiceCompleted: true,
      bestScore: 14,
      attempts: 1,
    });
    expect(merged.pulse).toEqual(added.pulse);
  });

  it('una lección en cada lado completa la práctica del módulo', () => {
    const merged = mergeProgress(
      { rests: recordSet(EMPTY_PROGRESS, 'rests', 'lesson1', EARLY) },
      { rests: recordSet(EMPTY_PROGRESS, 'rests', 'lesson2', LATE) },
    );
    expect(merged.rests).toMatchObject({
      practiceCompleted: true,
      completedSets: ['lesson1', 'lesson2'],
    });
  });

  it('un módulo sin lecciones no se da por practicado al unir dos teorías', () => {
    const theory = { notes: completeTheory(EMPTY_PROGRESS, EARLY) };
    expect(mergeProgress(theory, theory).notes?.practiceCompleted).toBe(false);
  });
});
