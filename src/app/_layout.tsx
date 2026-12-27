import { useEffect } from 'react';
import { StyleSheet } from 'react-native';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as SystemUI from 'expo-system-ui';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { useProgressSync } from '@/features/profile';
import { SheetHost, useAutofillStyle, useGhostClickGuard } from '@/shared/design-system';
import { ThemeProvider, useTheme } from '@/shared/theme';
import { useSessionTracking } from '@/shared/usage';

/**
 * Al entrar directo a una pantalla interna (recargar la página, un enlace) las
 * pestañas quedan debajo. Sin esto era la única pantalla y "Volver" no hacía
 * nada.
 */
export const unstable_settings = { anchor: '(tabs)' };

function ThemedApp() {
  const { colors } = useTheme();
  useGhostClickGuard();
  useAutofillStyle();
  useSessionTracking();
  useProgressSync();

  // Mantiene el fondo del sistema (visible en transiciones y tras la tab bar
  // bajo edge-to-edge) sincronizado con el tema activo.
  useEffect(() => {
    SystemUI.setBackgroundColorAsync(colors.background);
  }, [colors.background]);

  return (
    <>
      <Stack
        // Los paneles se pintan dentro de su pantalla: la siguiente los tapa.
        screenLayout={({ children }) => <SheetHost>{children}</SheetHost>}
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.background },
        }}
      >
        <Stack.Screen name="(tabs)" />
        {/* Configuración y Créditos viven fuera de las tabs: se abren desde el
            engranaje de Librería (y Créditos desde Configuración) y se cierran
            con la flecha de la cabecera. */}
        <Stack.Screen name="settings" />
        <Stack.Screen name="credits" />
        <Stack.Screen name="privacidad" />
        {/* Qué es cada sección, al tocar su cabecera. */}
        <Stack.Screen name="guide/path" />
        <Stack.Screen name="guide/exercises" />
        <Stack.Screen name="guide/library" />
        {/* La cuenta, desde Perfil. */}
        <Stack.Screen name="account/sign-in" />
        <Stack.Screen name="account/sign-up" />
        <Stack.Screen name="account/confirm" />
        <Stack.Screen name="account/recover" />
        <Stack.Screen name="account/edit" />
        {/* La lista de etapas, desde la tarjeta de etapa del Home. */}
        <Stack.Screen name="stages" />
        {/* La elección de nivel y la ronda también viven fuera de las tabs:
            una ronda empezada no debe poder abandonarse por accidente
            tocando otra pestaña. */}
        <Stack.Screen name="exercise/levels" />
        <Stack.Screen name="exercise/round" />
        <Stack.Screen name="exercise/summary" />
        <Stack.Screen name="exercise/sing" />
        <Stack.Screen name="exercise/sing-summary" />
        {/* Las lecciones del Home (teoría, práctica y resultado), por el mismo
            motivo: una práctica empezada no se abandona tocando otra pestaña. */}
        <Stack.Screen name="lesson/theory" />
        <Stack.Screen name="lesson/practice" />
        <Stack.Screen name="lesson/result" />
      </Stack>
      {/* Iconos claros: la cabecera morada cubre el área de la status bar. */}
      <StatusBar style="light" />
    </>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
});

export default function RootLayout() {
  // En nativo estas fuentes ya vienen embebidas por el plugin `expo-font`
  // (ver app.config.ts) y esto resuelve al instante; en web es la carga de
  // verdad, porque ahí no hay binario donde embeberlas. Hasta que estén no se
  // pinta nada: medir un texto con la fuente del sistema y luego pintarlo con
  // Poppins es justo lo que recorta las etiquetas.
  const [fontsLoaded] = useFonts({
    Poppins_400Regular: require('../../assets/fonts/Poppins_400Regular.ttf'),
    Poppins_500Medium: require('../../assets/fonts/Poppins_500Medium.ttf'),
    Poppins_600SemiBold: require('../../assets/fonts/Poppins_600SemiBold.ttf'),
    Poppins_700Bold: require('../../assets/fonts/Poppins_700Bold.ttf'),
    Poppins_800ExtraBold: require('../../assets/fonts/Poppins_800ExtraBold.ttf'),
  });

  if (!fontsLoaded) return null;

  return (
    // Raíz obligatoria de gesture-handler: sin ella los gestos de PushButton
    // (y con ellos la pulsación simultánea de varias notas) no se registran.
    <GestureHandlerRootView style={styles.root}>
      <SafeAreaProvider>
        <ThemeProvider>
          <ThemedApp />
        </ThemeProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
