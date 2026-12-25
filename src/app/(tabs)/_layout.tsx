import { Tabs } from 'expo-router';

import { DuolingoTabBar, TabBarProps } from '@/shared/design-system';
import { ExitConfirmation } from '@/shared/navigation';
import { useIsWideScreen } from '@/shared/theme';

export default function TabsLayout() {
  const isWide = useIsWideScreen();

  return (
    <>
      {/* Vive aquí, en la raíz de las pestañas, porque es el único sitio donde
          "atrás" significa cerrar la app. */}
      <ExitConfirmation />
      <Tabs
        screenOptions={{
          headerShown: false,
          // bottom-tabs (v7) ya arma un layout en fila y le da el resto del
          // ancho al contenido cuando la posición es 'left' — ver DuolingoTabBar.
          tabBarPosition: isWide ? 'left' : 'bottom',
        }}
        // El cast reconcilia BottomTabBarProps (react-navigation, no exportado
        // públicamente por expo-router) con la forma mínima que consumimos.
        tabBar={(props) => <DuolingoTabBar {...(props as unknown as TabBarProps)} />}
      >
        {/* El Home (la ruta de aprendizaje) es `index`: la app abre en `/`,
          así que es la pestaña inicial, como en Duolingo. */}
        <Tabs.Screen name="index" options={{ title: 'Ruta de aprendizaje' }} />
        <Tabs.Screen name="exercises" options={{ title: 'Ejercicios' }} />
        <Tabs.Screen name="library" options={{ title: 'Librería' }} />
        {/* Perfil es un placeholder ("Próximamente"), oculto por ahora a
          pedido del usuario (2026-12-09): la ruta sigue existiendo para que la
          arquitectura lo contemple, pero no tiene pestaña. Configuración
          tampoco es pestaña: se abre desde el engranaje de Librería. */}
        <Tabs.Screen name="profile" options={{ title: 'Perfil', href: null }} />
      </Tabs>
    </>
  );
}
