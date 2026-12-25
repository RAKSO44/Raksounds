import { useMemo } from 'react';

import { GearIcon, HeaderAction } from '@/shared/design-system';

import { useScreenRouter } from './useScreenRouter';

/**
 * El engranaje de Configuración, a la derecha de la cabecera de Librería y
 * de Perfil. Las demás pestañas llevan ahí la experiencia.
 */
export function useSettingsAction(): HeaderAction {
  const router = useScreenRouter();
  return useMemo(
    () => ({
      icon: <GearIcon />,
      accessibilityLabel: 'Configuración',
      onPress: () => router.push('/settings'),
    }),
    [router],
  );
}
