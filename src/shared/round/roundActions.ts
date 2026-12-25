import { SecondaryAction } from '@/shared/design-system';

/** "Repasar 3 fallos", sobre el "Continuar" de un resultado; nada si no los hubo. */
export function reviewAction(failedCount: number, onPress: () => void): SecondaryAction[] {
  if (failedCount === 0) return [];
  const label = failedCount === 1 ? 'Repasar 1 fallo' : `Repasar ${failedCount} fallos`;
  return [{ label, onPress }];
}

interface CorrectableRound {
  readonly phase: string;
  readonly isCorrect: boolean | null;
  /** Vez que se intenta el ejercicio (0 = la primera). */
  readonly attempt: number;
  readonly retry: () => void;
  readonly advance: () => void;
}

/**
 * Corregir es opcional: tras el fallo, "Continuar" sigue sin reintentar, y a
 * mitad de un reintento "Saltar" hace lo mismo.
 */
export function correctionActions(round: CorrectableRound): SecondaryAction[] {
  if (round.isCorrect === false) {
    return [{ label: 'Reintentar', tone: 'brand', onPress: round.retry }];
  }
  if (round.phase === 'answering' && round.attempt > 0) {
    return [{ label: 'Saltar', onPress: round.advance }];
  }
  return [];
}
