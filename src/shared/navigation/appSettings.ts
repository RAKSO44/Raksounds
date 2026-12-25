import { Linking } from 'react-native';

/**
 * Abre los ajustes de la app en el sistema (sus permisos). `null` donde no
 * existe esa pantalla (web): ahí solo se puede explicar qué hacer.
 */
export const openAppSettings: (() => void) | null = () => {
  Linking.openSettings().catch(() => undefined);
};
