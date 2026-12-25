import { useEffect, useState } from 'react';

interface RollingOptions {
  from: number;
  to: number;
  duration: number;
  /** Espera antes de empezar a subir. */
  delay?: number;
  /** Mientras es `false` se queda en `from` (la pantalla no se ve). */
  active?: boolean;
}

/** Una cifra que sube de `from` a `to`, frenando al llegar. */
export function useRollingNumber({
  from,
  to,
  duration,
  delay = 0,
  active = true,
}: RollingOptions): number {
  const [shown, setShown] = useState(from);

  useEffect(() => {
    if (!active || from >= to) return;
    let frame = 0;
    let startedAt: number | null = null;
    const tick = (now: number) => {
      startedAt ??= now;
      const progress = Math.min(1, (now - startedAt) / duration);
      setShown(Math.round(from + (to - from) * (1 - (1 - progress) ** 3)));
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    const wait = setTimeout(() => {
      frame = requestAnimationFrame(tick);
    }, delay);
    return () => {
      clearTimeout(wait);
      cancelAnimationFrame(frame);
    };
  }, [from, to, duration, delay, active]);

  // Una cifra de una subida anterior nunca se cuela por debajo de `from`.
  return Math.min(to, Math.max(from, shown));
}
