import Constants from 'expo-constants';
import { Platform } from 'react-native';

import { createLocalId } from '@/domain/experience';
import { continuesSession, PlatformCode, SessionRecord } from '@/domain/usage';

import { onOwnerChange } from '@/shared/account';

import { saveUsage } from './usageStore';

const PLATFORMS: Partial<Record<typeof Platform.OS, PlatformCode>> = {
  android: 'Android',
  ios: 'Ios',
};

let session: SessionRecord | null = null;
// Lo que se haga con otra cuenta es de otra sesión.
onOwnerChange(() => {
  session = null;
});

/** Lo que se guarda a la vez que la sesión (la actividad a medias). */
const listeners = new Set<() => void>();

export function onSessionTouch(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function deviceInfo(): Pick<SessionRecord, 'platform' | 'appVersion' | 'timeZone'> {
  return {
    platform: PLATFORMS[Platform.OS] ?? 'Web',
    appVersion: Constants.expoConfig?.version ?? 'No Aplica',
    timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC',
  };
}

function newSession(now: Date): SessionRecord {
  const at = now.toISOString();
  return {
    id: createLocalId(Math.random),
    ...deviceInfo(),
    startedAt: at,
    lastSeenAt: at,
  };
}

/**
 * Anota que la app sigue en pantalla y devuelve la sesión en curso: la misma,
 * o una nueva si se estuvo fuera un rato.
 */
export function touchSession(): SessionRecord {
  const now = new Date();
  session =
    session !== null && continuesSession(session, now)
      ? { ...session, lastSeenAt: now.toISOString() }
      : newSession(now);
  saveUsage('session', session);
  listeners.forEach((listener) => listener());
  return session;
}
