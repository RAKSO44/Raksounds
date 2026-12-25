import { useCallback } from 'react';

import { useHardwareBack } from './useHardwareBack';

/**
 * El "atrás" del sistema hace SIEMPRE lo que diga la pantalla, y ahí termina.
 * Es el caso normal de `useHardwareBack`; ese queda para quien necesita dejar
 * pasar el evento según el momento.
 */
export function useBackAction(onBack: () => void, active = true): void {
  useHardwareBack(
    useCallback(() => {
      onBack();
      return true;
    }, [onBack]),
    active,
  );
}
