import { useCallback, useState } from 'react';

/** Milisegundos desde que se abrió la pantalla. */
export function useStopwatch(): () => number {
  const [startedAt] = useState(() => Date.now());
  return useCallback(() => Date.now() - startedAt, [startedAt]);
}
