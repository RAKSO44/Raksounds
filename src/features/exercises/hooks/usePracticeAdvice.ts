import { useCallback, useState } from 'react';

import { pendingModules, PracticeKind } from '@/domain/lessons';
import { useLessonProgressStore, usePracticeGuideStore } from '@/shared/lesson-progress';

interface Advice {
  readonly kind: PracticeKind;
  readonly proceed: () => void;
}

export interface PracticeAdvice {
  /** El ejercicio del que se avisa, o `null` si no hay aviso a la vista. */
  kind: PracticeKind | null;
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
 * vuelve a ver. Sale si falta algo para el nivel 1, que es por donde se empieza,
 * y entonces enseña lo de todos los niveles.
 */
export function usePracticeAdvice(): PracticeAdvice {
  const [advice, setAdvice] = useState<Advice | null>(null);

  const adviseThen = useCallback((kind: PracticeKind, proceed: () => void) => {
    const progress = useLessonProgressStore.getState().modules;
    const pending = pendingModules(progress, { kind, level: 1 });
    if (pending.length === 0 || usePracticeGuideStore.getState().advised.includes(kind)) {
      proceed();
      return;
    }
    setAdvice({ kind, proceed });
  }, []);

  const proceed = useCallback(() => {
    if (advice === null) return;
    usePracticeGuideStore.getState().advise(advice.kind);
    // El aviso sigue puesto: la pantalla que se abre lo tapa y entonces se cierra.
    advice.proceed();
  }, [advice]);

  const dismiss = useCallback(() => setAdvice(null), []);

  return { kind: advice?.kind ?? null, adviseThen, proceed, dismiss };
}
