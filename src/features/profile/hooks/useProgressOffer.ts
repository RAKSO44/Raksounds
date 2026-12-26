import { useCallback, useMemo, useState } from 'react';
import { useFocusEffect } from 'expo-router';

import { totalXp } from '@/domain/experience';
import { useAccountStore } from '@/shared/account';
import { adoptAnonymousExperience, anonymousExperience, markXpSeen } from '@/shared/experience';
import {
  adoptAnonymousGuide,
  adoptAnonymousProgress,
  anonymousProgress,
} from '@/shared/lesson-progress';
import { adoptAnonymousUsage } from '@/shared/usage';

export interface ProgressOffer {
  /** XP ganada sin cuenta (0 si el progreso es anterior a la experiencia). */
  readonly xp: number;
  readonly username: string;
  readonly onAdd: () => void;
  /** Se respondió, con cualquiera de las dos opciones. */
  readonly onClose: () => void;
}

function addToAccount(): void {
  adoptAnonymousUsage();
  adoptAnonymousExperience();
  adoptAnonymousProgress();
  adoptAnonymousGuide();
  markXpSeen();
}

const answered = () => useAccountStore.setState({ progressOfferAnswered: true });

/**
 * La pregunta de si se añade a la cuenta lo hecho sin ella, o `null` si no hay
 * nada que preguntar. Nunca se añade sin un sí.
 */
export function useProgressOffer(): ProgressOffer | null {
  const username = useAccountStore((state) => state.profile?.username);
  const pending = useAccountStore((state) => !state.progressOfferAnswered);
  // Se entra desde otra pantalla: el panel espera a que se vea esta.
  const [focused, setFocused] = useState(false);
  useFocusEffect(
    useCallback(() => {
      setFocused(true);
      return () => setFocused(false);
    }, []),
  );

  return useMemo(() => {
    if (username === undefined || !pending || !focused) return null;
    const experience = anonymousExperience();
    const isEmpty =
      experience.T_ActividadRealizada.length === 0 && Object.keys(anonymousProgress()).length === 0;
    if (isEmpty) return null;
    return { xp: totalXp(experience), username, onAdd: addToAccount, onClose: answered };
  }, [username, pending, focused]);
}
