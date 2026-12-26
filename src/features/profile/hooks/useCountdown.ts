import { useEffect, useState } from 'react';

/** Cuenta atrás en segundos. Sigue el reloj: con la app en segundo plano no se atrasa. */
export function useCountdown() {
  const [{ untilMs, nowMs }, setTimes] = useState({ untilMs: 0, nowMs: 0 });
  const seconds = Math.max(0, Math.ceil((untilMs - nowMs) / 1000));
  const running = seconds > 0;

  useEffect(() => {
    if (!running) return;
    const tick = () => setTimes((times) => ({ ...times, nowMs: Date.now() }));
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [running]);

  const start = (total: number) => {
    const now = Date.now();
    setTimes({ untilMs: now + total * 1000, nowMs: now });
  };

  return { seconds, start };
}
