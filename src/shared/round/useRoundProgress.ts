import { useCallback, useEffect, useRef, useState } from 'react';

import { motion } from '@/shared/theme';

interface RoundProgressOptions {
  /** Posición del ejercicio en pantalla (0-based). */
  index: number;
  total: number;
  /** El ejercicio en pantalla ya se acertó, a la primera o al reintentarlo. */
  solved: boolean;
}

export interface RoundProgress {
  /** Ejercicios superados: lo que pinta `ExerciseProgressBar`. */
  completed: number;
  /** La ronda ya terminó: solo se espera a ver la barra llena. */
  ending: boolean;
  /** Termina la ronda: `done` corre una sola vez, con la barra ya llena. */
  finish: (done: () => void) => void;
}

/**
 * Avance de la barra de una ronda, como en Duolingo: sube al COMPROBAR una
 * respuesta correcta, no al pasar de ejercicio. Un fallo no la mueve hasta que
 * se corrige o se deja atrás.
 *
 * Siempre se llega a ver llena: si el último ejercicio se deja sin acertar,
 * "Continuar" la llena y el resultado espera a que termine de avanzar.
 */
export function useRoundProgress({ index, total, solved }: RoundProgressOptions): RoundProgress {
  const [ending, setEnding] = useState(false);
  const finished = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const finish = useCallback(
    (done: () => void) => {
      if (finished.current) return;
      finished.current = true;
      if (solved) {
        done();
        return;
      }
      setEnding(true);
      timer.current = setTimeout(done, motion.progress + motion.progressHold);
    },
    [solved],
  );

  return { completed: ending ? total : index + (solved ? 1 : 0), ending, finish };
}
