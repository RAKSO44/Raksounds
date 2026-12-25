import { useEffect } from 'react';
import { AppState, AppStateStatus } from 'react-native';

import { pauseActiveClock, resumeActiveClock } from './activeClock';
import { touchSession } from './session';

/**
 * Cada cuánto se anota que la app sigue abierta. Es lo más que se pierde si el
 * sistema la cierra de golpe; menor que `SESSION_GAP_MS`, o cortaría la sesión.
 */
const HEARTBEAT_MS = 15_000;

/** Mide el tiempo con la app en pantalla. Se monta una vez, en la raíz. */
export function useSessionTracking(): void {
  useEffect(() => {
    let timer: ReturnType<typeof setInterval> | undefined;
    const enter = () => {
      resumeActiveClock();
      touchSession();
      clearInterval(timer);
      timer = setInterval(touchSession, HEARTBEAT_MS);
    };
    const leave = () => {
      if (timer === undefined) return;
      clearInterval(timer);
      timer = undefined;
      touchSession();
      pauseActiveClock();
    };
    const follow = (state: AppStateStatus) => (state === 'active' ? enter() : leave());

    if (AppState.currentState !== 'background') enter();
    const subscription = AppState.addEventListener('change', follow);
    return () => {
      subscription.remove();
      leave();
      // Sin nadie que lo reanude, el reloj se quedaría parado.
      resumeActiveClock();
    };
  }, []);
}
