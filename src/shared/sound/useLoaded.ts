import { useEffect, useState } from 'react';

interface Loadable {
  load(): Promise<unknown>;
}

/**
 * Precarga un motor de audio al montar y dice cuándo está listo. El motor llega
 * de fuera (lo elige el hook de la feature) y tiene que ser siempre el mismo.
 *
 * Si la carga falla se queda en `false`: la pantalla sigue diciendo que carga, y
 * la siguiente que se abra lo vuelve a intentar.
 */
export function useLoaded(engine: Loadable): boolean {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let mounted = true;
    engine.load().then(
      () => {
        if (mounted) setReady(true);
      },
      () => undefined,
    );
    return () => {
      mounted = false;
    };
  }, [engine]);
  return ready;
}
