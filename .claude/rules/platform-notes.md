# Notas de plataforma y tooling (lecciones ya pagadas — no repetirlas)

## Dependencias

- Antes de proponer una librería nueva, verificar que sea la recomendación
  vigente de Expo/comunidad y pedir confirmación al usuario. No instalar nada
  hasta que haya código que lo consuma.
- Un módulo nativo nuevo (o un cambio de config nativa) exige **rebuild del dev
  build** (`npx expo run:android`); recargar JS no basta.

## Tooling

- TypeScript 6 ya no incluye los `@types/*` automáticamente: `tsconfig.json`
  lleva `"types": ["jest"]`.
- `expo lint` cachea en `.expo/cache/eslint/`: si reporta errores fantasma
  tras instalar paquetes, borrar esa carpeta.
- La regla de oro (`domain/` puro) la hace cumplir ESLint con
  `no-restricted-imports` en `eslint.config.js`.

## Audio

- Motor y banco de muestras: ver `src/infrastructure/audio/README.md`. Nunca
  volver a un reproductor de medios (expo-audio) para las teclas, ni
  transponer en caliente.
- **Sin boost de volumen.** El banco cromático ya sale con +7 dB y sus picos
  quedan justo bajo 0 dBFS: cualquier ganancia de bus >1 satura (un limitador
  solo cambia recorte duro por saturación). El ajuste de volumen se eliminó a
  pedido del usuario. El bus lleva `MASTER_GAIN = 0.45` (≈ -7 dB: deshace
  la subida del banco). Con 0.7 los acordes de 3–4 notas de la entonación
  pasaban de 1 y se oían como estática aun con volumen bajo (el recorte es
  digital). El limitador soft-clip recibe la señal dividida entre
  `LIMIT_RANGE` porque un WaveShaper FIJA todo lo que sale de [-1, 1]: con la
  curva acabando en 1, cualquier exceso era recorte duro. No reintroducir un
  slider que amplifique.

- **Lo que suena junto, en UN reloj.** Piano y metrónomo comparten el
  `AudioContext` (`infrastructure/audio/audioEngine.ts`) y las notas se
  programan en el instante de audio del golpe (`PulseBeat.atMs`,
  `PulseStart.atMs`). Con un contexto cada uno y conversiones vía
  `performance.now()`, figura y pulso se oían desalineados. No crear otro
  contexto para algo que deba sonar en tiempo con el piano.
- **Muestras que deben sonar a tiempo: FLAC recortado, nunca MP3.** Un MP3
  siempre empieza con silencio (retardo del códec y el marco "Info" de LAME,
  que dr_mp3 en nativo decodifica como audio: 25–50 ms). Recortar el
  original no sirve, porque al volver a codificar en MP3 el silencio vuelve.
  El banco de piano se genera en FLAC con el aire inicial recortado
  (`scripts/build-piano-samples.mjs`): cada archivo empieza en su ataque y el
  motor lo reproduce desde 0, sin medir ni compensar nada en el teléfono.
  `.flac` está registrado en `metro.config.js` y en `jest.transform`.
- **`start()` antes de cualquier `stop()`** en un `AudioBufferSourceNode`:
  el motor nativo lanza `InvalidStateError` y, dentro de un gesto, cierra la
  app (pasó con `playTimed`). El doble de los tests lanza igual.
- **Duraciones que importan (figuras): `playTimed`, nunca `noteOn`/`noteOff`.**
  `noteOff` garantiza 1,5 s por nota (una tecla tocada no debe sonar a
  chasquido) más 0,7 s de release: con él la negra, la corchea y la
  semicorchea sonaban igual. Un clip `rhythm` programa cada nota en el reloj
  de audio con su duración exacta y un apagador de 60 ms que va DENTRO de
  ella: si empieza al acabar, pisa el ataque de la nota siguiente.
- **Las figuras no suenan con el banco de piano** sino con `figurePlayer`: una
  muestra de piano + órgano, porque el piano solo se apaga y no se sabe si una
  figura larga sigue. Va al nivel del metrónomo; se regenera con
  `scripts/build-figure-tone.mjs`.

## Micrófono (entonación)

- Se captura con el `AudioRecorder` de react-native-audio-api (`onAudioReady`,
  bloques de 2048 muestras), sin librería nueva. El permiso lo declara el
  plugin en `app.config.ts` (`iosMicrophonePermission` y `RECORD_AUDIO` en
  `androidPermissions`): ese array REEMPLAZA el del plugin, por eso repite los
  permisos de servicio en primer plano. Cambiarlo exige `expo prebuild` +
  rebuild.
- Antes de abrir el micrófono se silencia el piano y los primeros 250 ms se
  tratan como silencio (`TAKE_RULES.warmupMs`): si no, la cola de la muestra
  se califica como si fuera la voz.
- En web los bloques salen de un `AudioWorklet`, contiguos. Con un
  `AnalyserNode` leído por temporizador se repetían y perdían trozos: servía
  para detectar la altura, no para volver a oír la toma.
- Al volver a oír la toma se iguala su VOLUMEN MEDIO (RMS de los tramos con
  voz) al del piano, no su pico: una voz sostenida con el mismo pico que una
  nota de piano suena mucho más fuerte (`playbackGain`).
- En web se desactivan `echoCancellation`, `noiseSuppression` y
  `autoGainControl`: el procesado de llamada deforma la voz cantada.

## Gestos (multitouch)

- `PushButton` usa `Gesture.LongPress().minDuration(0)` para que el note-on
  sea al tocar, con `maxDistance` finito (`PRESS_SLOP`): al superarlo el gesto
  se cancela y el `ScrollView` toma el control, así arrastrar sigue haciendo
  scroll. Requiere `GestureHandlerRootView` en `src/app/_layout.tsx`.
- En Jest el `GestureDetector` se mockea en `jest.setup.js` con un `Pressable`
  que dispara los mismos callbacks: el reconocimiento real es nativo y nunca
  se activaría en Node.

## Animaciones y medidas (nativo)

- **`withTiming` puede empezar hacia atrás**: arranca con la hora actual y el
  fotograma siguiente trae la del refresco de pantalla, algo anterior, así que el
  tiempo sale negativo. Con `Easing.out(Easing.cubic)` la hoja de corrección subía
  antes de bajar y la barra de progreso retrocedía en cada ejercicio (desde 0, un
  ancho negativo). Se usa `easeOut` (`shared/theme/easing.ts`), que lo recorta.
- **`measureLayout` exige un ANCESTRO** como referencia: con una vista hermana
  falla en Android sin avisar (solo llama al segundo callback) y en web sí
  funciona. Por eso la ruta no saltaba a la etapa pedida. En Jest responde
  siempre: solo se ve en el dispositivo.
- Un texto que cambia mientras se anima el layout (la XP al subir) necesita su
  ancho reservado: si no, tiembla lo de al lado y puede cortarse un dígito.

## Navegador (web)

- **Una pestaña que aún no se ve mide todo 0**, y `onLayout` avisa de cambios
  de tamaño, no de posición: descartar las medidas 0 y, para saltar a un punto,
  medir en el momento (`measureLayout`), no con posiciones guardadas.
- **Expo Router retrocede solo** (`history.go`) al navegar a una pestaña ya
  visitada: `browserBack.ts` lo distingue del "atrás" del usuario.
- **El "atrás" no se puede cancelar**: `popstate` avisa cuando ya se
  retrocedió. `browserBack.ts` vuelve a la entrada de la que se salió y ahí
  corre el manejador. No apilar entradas "guardia" al montar una pantalla:
  Expo Router escribe la suya después y la guardia queda debajo, sin efecto.
- Ese oyente se registra al CARGAR el módulo, antes que el de Expo Router: en
  `window` la fase de captura no adelanta a nadie, manda el orden de registro.
- **Clic fantasma**: tras levantar el dedo el navegador manda un `click` a lo
  que haya debajo en ese momento. Como los botones actúan al soltar, caía en
  la pantalla recién descubierta ("Continuar" abría la Librería).
- **Hidratación (#418)**: al recargar una pantalla interna, React avisa y
  vuelve a pintar en el navegador, porque el HTML exportado no conoce los
  parámetros de la dirección ni lleva las pestañas debajo (`anchor`). No se
  ve ni rompe nada.

## Háptica en Android

- `Haptics.impactAsync()` en Android NO llega al motor afinado del fabricante:
  construye una waveform a mano (Medium y Rigid son idénticas, ~43 ms a
  50/255), que se siente como un zumbido flojo. Subir el estilo no lo arregla.
- En Android se usa `Haptics.performAndroidHapticsAsync(type)` (pasa por
  `View.performHapticFeedback`, la misma ruta que el teclado y Duolingo); en
  iOS se mantiene `impactAsync` (Taptic Engine). El mapeo vive en
  `src/shared/haptics/haptics.ts`.

## Persistencia (MMKV v4)

- Preferencias con `react-native-mmkv` + `persist` de zustand. Se eligió MMKV
  por ser **síncrono**: el store rehidrata antes del primer render y el tema no
  parpadea al abrir (AsyncStorage sí parpadearía).
- API v4 (Nitro), distinta de v3: `createMMKV({ id })`, NO `new MMKV()`; el
  borrado es `remove(key)`, NO `delete`. En Jest se mockea en `jest.setup.js`
  con un `Map` en memoria.

## Splash de Android 12+

- Android enmascara el ícono a un **círculo de 192dp** dentro de un lienzo de
  288dp; expo-splash-screen escala el PNG a `imageWidth` dp centrado.
- Para que no se recorte, el radio máximo del arte debe quedar < 96dp:
  `radioMax_dp = (radioMax_px / anchoPNG_px) × imageWidth`. Con el
  `splash-icon.png` actual el valor es `imageWidth: 240` (~91dp).
- Agregar padding transparente al PNG y subir `imageWidth` "para compensar" se
  cancelan exactamente: no cambia nada.
- `gradlew assembleRelease` NO regenera los drawables: tras cambiar la config
  del splash correr `npx expo prebuild --platform android` primero.

## Dibujos (SVG)

- `transform: [{ skewX }]` en vistas se ignora en Android (en web sí
  funciona): una forma inclinada hecha así sale rectangular en el teléfono.
  Las formas con lados inclinados o degradados van con `react-native-svg`
  (el metrónomo). Instalarlo exigió rebuild del dev build.
