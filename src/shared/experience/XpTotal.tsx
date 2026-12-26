import { useCallback, useEffect, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { create } from 'zustand';

import { totalXp } from '@/domain/experience';
import { onOwnerChange } from '@/shared/account';
import { XpCounter } from '@/shared/design-system';
import { motion } from '@/shared/theme';

import { useExperienceStore, useTotalXp } from './experienceStore';

/**
 * El total que el usuario ya vio subir. Es compartido: lo ganado se celebra una
 * sola vez, en la primera cabecera que se vea, y no en cada pestaña.
 */
const useSeenXp = create<{ seen: number }>(() => ({
  seen: totalXp(useExperienceStore.getState().database),
}));

/** Da por visto el total: cambiar de cuenta o añadir lo anterior no es ganar XP. */
export function markXpSeen(): void {
  useSeenXp.setState({ seen: totalXp(useExperienceStore.getState().database) });
}
// El store de la experiencia se cargó antes, así que aquí ya tiene lo de su dueño.
onOwnerChange(markXpSeen);

/** La experiencia total, para la cabecera de una pestaña. */
export function XpTotal({ showGain }: { showGain?: boolean }) {
  const value = useTotalXp();
  const seen = Math.min(
    value,
    useSeenXp((state) => state.seen),
  );

  const [active, setActive] = useState(false);
  useFocusEffect(
    useCallback(() => {
      setActive(true);
      return () => setActive(false);
    }, []),
  );

  useEffect(() => {
    if (!active || value === seen) return;
    const markSeen = () => useSeenXp.setState({ seen: value });
    const shownAt = Date.now();
    const settle = setTimeout(markSeen, motion.xpGainHold);
    return () => {
      clearTimeout(settle);
      // Se cambió de pantalla a mitad: ya se vio empezar, así que no se repite.
      if (Date.now() - shownAt >= motion.screenCover) markSeen();
    };
  }, [active, value, seen]);

  return <XpCounter value={value} seen={seen} active={active} showGain={showGain} />;
}
