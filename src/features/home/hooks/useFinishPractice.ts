import { useEffect } from 'react';

import {
  attemptResult,
  ModuleId,
  PracticeOutcome,
  practiceLength,
  PracticeSet,
  progressOf,
} from '@/domain/lessons';
import { recordActivity } from '@/shared/experience';
import { useLessonProgressStore } from '@/shared/lesson-progress';
import { useScreenRouter } from '@/shared/navigation';
import { ActivityLog } from '@/shared/usage';

import { PracticeAttempt } from './usePracticeSession';

interface FinishOptions {
  moduleId: ModuleId;
  /** La lección, o `null` si la práctica del módulo es una sola. */
  set: PracticeSet | null;
  /** El intento cuyos fallos se repasan, o `null` si es uno normal. */
  review: PracticeAttempt | null;
  seed: number;
  /** Ejercicios de esta tanda (en un repaso, solo los fallados). */
  planned: number;
  /** `null` hasta terminar. */
  outcome: PracticeOutcome | null;
  log: ActivityLog;
}

/**
 * Al terminar la tanda guarda el progreso y la experiencia, y REEMPLAZA la
 * pantalla por el resultado, para no volver a ejercicios ya respondidos.
 */
export function useFinishPractice({
  moduleId,
  set,
  review,
  seed,
  planned,
  outcome,
  log,
}: FinishOptions): void {
  const router = useScreenRouter();

  useEffect(() => {
    if (outcome === null) return;
    const { score, pending, gained, solved, passed } = attemptResult(
      practiceLength(moduleId, set?.id),
      outcome,
      review,
    );

    const store = useLessonProgressStore.getState();
    const isDone = () =>
      progressOf(useLessonProgressStore.getState().modules, moduleId).practiceCompleted;
    const before = isDone();
    if (set !== null) store.recordSet(moduleId, set.id, { passed, review: review !== null });
    else if (review === null) store.recordPractice(moduleId, score, solved);
    else store.recordReview(moduleId, solved);

    const { id, durationMs } = log.finish();
    const activity = recordActivity(
      { type: 'practice', module: moduleId, set: set?.id ?? null },
      {
        total: planned,
        correct: outcome.correct,
        close: 0,
        corrected: outcome.corrected.length,
        durationMs,
        ...(review === null ? {} : { retry: { passed } }),
      },
      id,
    );
    router.replace({
      pathname: '/lesson/result',
      params: {
        module: moduleId,
        ...(set === null ? {} : { set: set.id }),
        score: String(score),
        failed: outcome.failed.join(','),
        pending: pending.join(','),
        from: String(review?.from ?? seed),
        activity,
        ...(gained > 0 ? { gained: String(gained) } : {}),
        // Con esto se completaron todos los ejercicios del módulo.
        ...(!before && isDone() ? { completed: '1' } : {}),
      },
    });
  }, [outcome, review, set, moduleId, router, planned, log, seed]);
}
