import { useCallback, useEffect, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { create } from 'zustand';

import { totalXp } from '@/domain/experience';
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

/** La experiencia total, para la cabecera de una pestaña. */
export function XpTotal({ showGain }: { showGain?: boolean }) {
  const value = useTotalXp();
  const seen = Math.min(
    value,
    useSeenXp((state) => state.seen),
  );

  const [active, setActive] = useState(true);
  useFocusEffect(
    useCallback(() => {
      setActive(true);
      return () => setActive(false);
    }, []),
  );

  useEffect(() => {
    if (!active || value === seen) return;
    const settle = setTimeout(() => useSeenXp.setState({ seen: value }), motion.xpGainHold);
    return () => clearTimeout(settle);
  }, [active, value, seen]);

  return <XpCounter value={value} seen={seen} active={active} showGain={showGain} />;
}
