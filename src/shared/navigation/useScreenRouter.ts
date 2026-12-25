import { useMemo } from 'react';
import { useNavigation, useRouter } from 'expo-router';

/**
 * El router de una pantalla: solo navega mientras esa pantalla está al frente.
 *
 * Al abrir otra, la de atrás sigue recibiendo toques hasta que la transición la
 * tapa: tocar rápido un botón abría la misma pantalla dos veces, y "Volver"
 * retrocedía dos. El foco cambia en cuanto se navega, antes que la animación, así
 * que el segundo toque se descarta sin temporizadores ni bloqueos que soltar.
 *
 * Es el único `useRouter` de las features (lo exige ESLint): así cualquier botón
 * nuevo ya nace protegido.
 */
export function useScreenRouter(): ReturnType<typeof useRouter> {
  const router = useRouter();
  const navigation = useNavigation();
  return useMemo(() => {
    const whenFocused =
      <Args extends unknown[]>(go: (...args: Args) => void) =>
      (...args: Args) => {
        if (navigation.isFocused()) go(...args);
      };
    return {
      ...router,
      push: whenFocused(router.push),
      navigate: whenFocused(router.navigate),
      replace: whenFocused(router.replace),
      back: whenFocused(router.back),
      dismiss: whenFocused(router.dismiss),
      dismissTo: whenFocused(router.dismissTo),
      dismissAll: whenFocused(router.dismissAll),
    };
  }, [router, navigation]);
}
