# Arquitectura — regla de dependencias

Las capas solo pueden importar en esta dirección (de arriba hacia abajo):

```
app/            → wrappers finos de Expo Router. Solo importan de features/.
features/       → pantallas, componentes y hooks de cada feature.
                  Importan de domain/, shared/ y (solo en hooks de
                  composición, ej. useScalePlayer) de infrastructure/.
infrastructure/ → implementaciones concretas (react-native-audio-api, etc.).
                  Solo importan interfaces/tipos de domain/.
shared/         → design-system, theme y utilidades transversales (haptics,
                  settings, navigation). No importan de features/ ni de app/.
domain/         → TypeScript puro. NO importa NADA: ni react, ni react-native,
                  ni expo, ni de otras capas. 100% testeable con Jest solo.
```

Reglas concretas:

- Si aparece un import de `react`, `react-native` o `expo*` dentro de
  `src/domain/`, es un error de arquitectura: detente y avísame.
- Los componentes de UI dependen de la **interfaz** (`IAudioPlayer`), nunca de
  la implementación (`PianoSamplerPlayer`). La implementación se inyecta en un
  único punto de composición (hook o provider).
- Los archivos de `src/app/` son wrappers finos: importan una screen de
  `features/*/screens/` y la devuelven. Cero lógica, cero estilos ahí.
- Una feature no importa de otra feature. Lo compartido entre features vive en
  `shared/` (UI) o `domain/` (lógica).
- Toda feature tiene la misma forma: `screens/` (lo que importa `app/`),
  `components/`, `hooks/` si los hay, y un `index.ts` que exporta sus
  pantallas. `app/` importa SIEMPRE del barrel (`@/features/settings`), nunca
  de `features/x/screens/...`.
- Excepción al barrel: `infrastructure/audio/` se importa por archivo
  (`@/infrastructure/audio/pianoPlayer`). Cada archivo crea una instancia
  única con su motor nativo; un barrel las crearía TODAS al importar una.
- Las features navegan con `useScreenRouter` (`shared/navigation/`), nunca con el
  `useRouter` de Expo Router (lo exige ESLint): solo actúa con su pantalla al
  frente, así un doble toque no abre dos pantallas ni retrocede dos.
- Cada módulo expone su API pública vía `index.ts` (barrel); desde fuera del
  módulo se importa del barrel, no de archivos internos.
- Los `_layout.tsx` de `app/` montan los proveedores y la navegación, así que
  también importan de `shared/`. Nunca de `domain/` ni de `infrastructure/`.
- `infrastructure/` solo se importa desde `features/*/hooks/`. Un hook de
  `shared/` que necesita un motor recibe la interfaz por parámetro
  (`shared/sound/`).
- **ESLint hace cumplir todo lo anterior** (`eslint.config.js`). Un archivo solo
  admite una configuración de `no-restricted-imports`: una regla nueva se añade a
  su bloque, no en uno aparte, que pisaría al primero.

Piezas comunes que hay que usar antes de escribir otra:

| Para | Está en |
|---|---|
| Azar (siempre con semilla) | `domain/random` |
| Marco de una tanda, doble toque, reintentar, saltar y repasar | `shared/round` |
| Cargar un motor, voces pulsadas, efectos | `shared/sound` |
| Medidas y gesto de un teclado de piano | `shared/design-system/pianoKeyboard.ts` |
| Guardar en el dispositivo | `shared/storage` |
| Guardar progreso (un cajón por cuenta) | `ownedStorage` de `shared/account` |
| Subir y bajar el progreso de la cuenta | `shared/sync` y `domain/sync` |
| La sesión y el perfil guardados | `shared/account` |
| Registrar el uso (toda actividad o ejercicio nuevo) y medir tiempo | `shared/usage` |
| Opciones y ritmos de una práctica | `domain/lessons/practiceParts.ts` |

## Soporte web (react-native-web)

Raksound corre en iOS, Android **y** web desde el mismo árbol de código. La
decisión de arquitectura (2026-08) fue explícita: **NO** carpetas paralelas
`android/`, `ios/`, `web/` con lógica duplicada. Esas carpetas ya existen pero
son las que genera `expo prebuild` (nativo, gitignoradas) — no se crea una
tercera a mano para web. En vez de eso, cada plataforma comparte el 100% del
árbol y solo diverge donde una capa toca una API que no existe en la otra,
usando la resolución de extensión de plataforma de Metro: un archivo
`nombre.web.ts`/`.web.tsx` junto al original (`nombre.ts`) se usa
automáticamente al compilar para web, sin tocar los imports que lo consumen.

Reglas concretas:

- **Solo `infrastructure/` y `shared/`** pueden tener archivos `.web.ts` /
  `.web.tsx`. `domain/` (TS puro) y `features/` (composición de UI) deben ser
  el mismo código en las tres plataformas — si una pantalla necesita ramificar
  por plataforma, es señal de que la lógica que cambia pertenece más abajo
  (un hook de `infrastructure/` o un componente de `shared/`), no de que la
  pantalla deba forkearse.
- **Diferencias de layout por ANCHO de pantalla no son diferencias de
  plataforma.** Web abierta en un celular debe verse igual que la app nativa;
  el layout de escritorio se decide por breakpoint (`useWindowDimensions` +
  tokens de `shared/theme`) dentro del mismo componente, nunca con un archivo
  `.web.tsx` — un archivo `.web.tsx` implicaría que TODO acceso web (incluido
  desde el celular) se ve distinto, que es exactamente lo que no queremos.
- Módulos que ya son multiplataforma sin shim (no tocar):
  - `domain/` — TypeScript puro, corre igual en las tres plataformas.
  - `react-native-gesture-handler` y `react-native-reanimated` — tienen
    implementación web (Reanimated cae a JS puro en vez de worklets nativos).
  - `react-native-audio-api` — tiene dos motores bajo la misma interfaz:
    nativo (JSI) y web (delega al Web Audio API real del navegador). Por eso
    `PianoSamplerPlayer.ts` (que ya está escrito 100% contra Web Audio API) no
    necesita una variante web: es la misma capa en las tres plataformas.
  - `expo-haptics` — ya no-opea en web vía el propio `Platform.OS === 'web'`
    de `shared/haptics/haptics.ts`; no hace falta un shim aparte.
- Módulos que SÍ necesitan shim porque son nativos puros (JSI) sin build web:
  - `react-native-mmkv` → `shared/storage/mmkvStorage.ts` (nativo) +
    `shared/storage/mmkvStorage.web.ts` (web, respaldado por `localStorage`).
  - El `AudioRecorder` de `react-native-audio-api` (micrófono) no tiene build
    web → `infrastructure/audio/microphone.ts` (nativo) +
    `microphone.web.ts` (`getUserMedia` + `AnalyserNode`), ambos detrás de
    `IMicrophone`.
    Mismo patrón a seguir si en el futuro se agrega otro módulo nativo sin
    soporte web (p. ej. algo de sistema de archivos): shim colocado junto al
    original, misma forma de interfaz, sin duplicar el resto del módulo.
- Módulos con variante web porque el navegador se comporta distinto:
  - "Atrás" → `shared/navigation/browserBack.ts` + `useHardwareBack.web.ts` y
    `useBackGesture.web.ts`. Toda pantalla o diálogo que intercepte el "atrás"
    usa `useHardwareBack`, nunca `BackHandler` ni `popstate` a mano.
  - Ajustes de la app → `shared/navigation/appSettings.ts`: `null` en web
    (`Linking.openSettings` no existe ahí).
  - Clic fantasma → `shared/design-system/useGhostClickGuard.web.ts`, montado
    una vez en `app/_layout.tsx`.
  - Audio suspendido → `infrastructure/audio/resumeOnTouch.web.ts`.
- `app/_layout.tsx` declara `anchor: '(tabs)'`: sin eso, al recargar una
  pantalla interna era la única de la pila y "Volver" no hacía nada.
- Jest corre sobre la plataforma nativa por defecto (preset `jest-expo`), así
  que los archivos `.web.ts` no se ejercitan en la suite actual. Si un shim
  web deja de ser trivial (más allá de reimplementar la misma interfaz),
  agregarle test propio en vez de asumir que "como pasa en nativo, pasa en
  web".

### Layout responsive (breakpoint, no plataforma)

- `shared/theme/tokens.ts` define `breakpoints.wide` (900px) y
  `navigation.railWidth` (88px). `useIsWideScreen()` (`shared/theme/`) es la
  ÚNICA fuente de verdad sobre si el layout es "angosto" o "ancho" — se basa
  en `useWindowDimensions`, no en `Platform.OS`.
- La navegación (`DuolingoTabBar`) usa esa señal para decidir su propia forma
  (tab bar inferior vs. riel lateral), y `(tabs)/_layout.tsx` la usa para fijar
  `screenOptions.tabBarPosition` (`'bottom' | 'left'`) en el `<Tabs>` de
  Expo Router. Ese `tabBarPosition` es una opción NATIVA de
  `@react-navigation/bottom-tabs` v7 (vendorizada dentro de `expo-router`):
  cuando es `'left'`/`'right'`, `BottomTabView` cambia su contenedor raíz a
  `flexDirection: 'row'` y el contenido de la pantalla activa (`flex: 1`)
  automáticamente ocupa el resto del ancho. Por eso no hizo falta ningún
  `marginLeft`/posicionamiento absoluto a mano: es el mecanismo que la propia
  librería expone para este patrón ("adaptive navigation" estilo Material 3),
  y es compatible con un `tabBar` custom como `DuolingoTabBar`.
- Si se agrega una segunda pantalla que necesite reflow propio en ancho
  (grillas, columnas), sigue el mismo patrón: leer `useIsWideScreen()` y
  ramificar el layout dentro del propio componente — nunca un archivo
  `.web.tsx`, porque la condición es el ancho, no la plataforma.

### Config y deploy

- `app.config.ts` reemplaza a `app.json` (antes estático). Motivo: el
  `experiments.baseUrl` que necesita el export de GitHub Pages
  (`/Raksounds`, porque el sitio vive en `usuario.github.io/Raksounds`) solo
  debe activarse al exportar para GitHub Pages — si quedara fijo en JSON,
  `expo start --web` serviría todo bajo `/Raksounds` y rompería el dev
  server local. La condición vive en una sola variable de entorno
  (`EXPO_PUBLIC_GH_PAGES_BUILD`) leída en `app.config.ts`.
- Scripts (`package.json`):
  - `npm run web` — dev server con hot reload (`expo start --web`).
  - `npm run export:web` — build estático a `dist/`, sin prefijo de ruta
    (para probar el export localmente, ej. `npx serve dist`).
  - `npm run deploy:web` — build con el `baseUrl` de GitHub Pages activado
    y publicación a la rama `gh-pages` (paquete `gh-pages`).
- Antes de que `deploy:web` sirva de verdad hace falta habilitar GitHub Pages
  en el repo (Settings → Pages → Deploy from a branch → `gh-pages` / root).
  Es un cambio de configuración del repositorio, no de código: no se hizo
  automáticamente.
