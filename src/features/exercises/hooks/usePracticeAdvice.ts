import { useCallback, useState } from 'react';

import { PathModule, pendingModules, PracticeKind } from '@/domain/lessons';
import { useLessonProgressStore, usePracticeGuideStore } from '@/shared/lesson-progress';

interface Advice {
  readonly pending: readonly PathModule[];
  readonly proceed: () => void;
}

export interface PracticeAdvice {
  /** Módulos que conviene ver antes, o `null` si no hay aviso a la vista. */
  pending: readonly PathModule[] | null;
  /** Entra al ejercicio; la primera vez, si falta algo de la ruta, avisa antes. */
  adviseThen: (kind: PracticeKind, proceed: () => void) => void;
  /** Practicar de todos modos. */
  proceed: () => void;
  /** Cierra el aviso sin entrar: la próxima vez vuelve a salir. */
  dismiss: () => void;
}

/**
 * La recomendación de ver antes ciertos módulos de la ruta. No bloquea: sale
 * una sola vez por tipo de ejercicio, y quien decide practicar igual no la
 * vuelve a ver. Mira el nivel 1, que es por donde se empieza; lo de los demás
 * lo dice cada nivel en su pantalla.
 */
export function usePracticeAdvice(): PracticeAdvice {
  const [advice, setAdvice] = useState<(Advice & { kind: PracticeKind }) | null>(null);

  const adviseThen = useCallback((kind: PracticeKind, proceed: () => void) => {
    const progress = useLessonProgressStore.getState().modules;
    const pending = pendingModules(progress, { kind, level: 1 });
    if (pending.length === 0 || usePracticeGuideStore.getState().advised.includes(kind)) {
      proceed();
      return;
    }
    setAdvice({ kind, pending, proceed });
  }, []);

  const proceed = useCallback(() => {
    if (advice === null) return;
    usePracticeGuideStore.getState().advise(advice.kind);
    setAdvice(null);
    advice.proceed();
  }, [advice]);

  const dismiss = useCallback(() => setAdvice(null), []);

  return { pending: advice?.pending ?? null, adviseThen, proceed, dismiss };
}
