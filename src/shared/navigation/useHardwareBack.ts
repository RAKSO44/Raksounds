import { useEffect } from 'react';
import { BackHandler } from 'react-native';

/**
 * Intercepta el botón "atrás" del sistema (Android) mientras el componente está
 * montado.
 *
 * El manejador devuelve si CONSUMIÓ el evento: `true` lo detiene ahí (la
 * pantalla decide por su cuenta qué significa volver) y `false` lo deja seguir
 * su curso normal, que es lo que permite que una pantalla apilada se cierre
 * como siempre. Los manejadores corren del más reciente al más antiguo, así que
 * la pantalla de arriba siempre tiene la última palabra.
 *
 * Con `active` en `false` no se registra. Lo que solo intercepta a ratos (una
 * tarjeta abierta, un diálogo) debe usarlo en vez de devolver `false`: el
 * "atrás" del navegador (`useHardwareBack.web.ts`) no puede consultar antes.
 *
 * En iOS `BackHandler` no emite nada, así que ahí el hook no hace nada.
 */
export function useHardwareBack(onBack: () => boolean, active = true): void {
  useEffect(() => {
    if (!active) return;
    const subscription = BackHandler.addEventListener('hardwareBackPress', onBack);
    return () => subscription.remove();
  }, [onBack, active]);
}
