# shared/design-system/

Componentes base reutilizables, **100% propios** (sin frameworks de estilos:
ni NativeWind, ni Tamagui — decisión de diseño del proyecto).

Se estilizan con `StyleSheet` de React Native y consumen tokens/colores de
`src/shared/theme/` (siempre vía `useTheme()`, nunca colores hardcodeados).

La estética es **Duolingo**; ver `.claude/rules/design-system.md`. Antes de crear
un control nuevo, reutiliza estos:

- **`PushButton`** — botón con "labio" 3D. `variant="solid"` (color entero fijo,
  p. ej. notas) o `variant="selectable"` (neutro → marca al seleccionarse, p. ej.
  selectores principales). Snap instantáneo al presionar y al soltar + háptica.
- **`GroupedOptionList`** — lista agrupada (tarjeta con filas + divisores, fila
  activa en el acento secundario). Jerarquía **por debajo** de `PushButton`.
- **`SectionCard`** — tarjeta de sección: ícono + título, un control opcional a
  la altura del título (`headerRight`) y contenido debajo (`children`).
- **`Header`** — cabecera de marca que cubre el área de la status bar. Con
  `onBack` muestra la flecha de volver.
- **`DuolingoTabBar`** — barra inferior solo de íconos (juguetones), sin texto.
- **`MicButton`** — micrófono estilo Duolingo: cuadrado azul con ícono en
  reposo, se ensancha a píldora con puntos al abrirse, barras que siguen el
  volumen de la voz al escuchar, y gris hundido con puntos al deshabilitarse.
  Mismo relieve y háptica que `PushButton`; el volumen llega como `SharedValue`
  para que las barras se muevan sin repintar React.
- **`TextLink`** — acción de texto, sin relieve, por debajo de un `PushButton` ("Crear
  cuenta" en Perfil).
