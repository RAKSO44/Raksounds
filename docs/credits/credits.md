# Créditos

Este archivo es la **única** fuente de créditos del proyecto: no debe haber
`CREDITS.md` sueltos en `assets/` ni en ninguna otra carpeta. La pantalla de
Créditos de la app (`src/features/credits/`) muestra esta misma información,
salvo lo marcado como "solo aquí".

## Creación de la app

Oscar Alonso Cruzalegui Castillo
oscarcruzaleguicastillo@gmail.com

(Solo aquí, en docs: no se muestra en la pantalla de Créditos de la app.)

## Colaborador clave

Claude Code

(Solo aquí, en docs: no se muestra en la pantalla de Créditos de la app.)

## Mensaje del autor

El texto que la app muestra en Créditos vive en
[`author-message.md`](./author-message.md).

---

## Sonidos y música

### Muestras de piano — Salamander Grand Piano

Grabado por **Alexander Holm** (Yamaha C5).
Licencia **CC BY 3.0** — <https://creativecommons.org/licenses/by/3.0/>

- Fuente original: <https://sfzinstruments.github.io/pianos/salamander/>
- Archivos mp3 (muestreo en terceras menores, C2–C7, una capa de velocidad)
  obtenidos de la distribución del proyecto Tone.js:
  <https://tonejs.github.io/audio/salamander/>
- Originales sin modificar: `assets/audio/piano/`
- Banco que consume la app: `assets/audio/piano-chromatic/`

La atribución debe mantenerse en la app publicada (pantalla de Créditos o ficha
de la tienda), **indicando que las muestras fueron modificadas**.

### Qué se hizo con ellas (obra derivada)

Los archivos de `assets/audio/piano-chromatic/` **no son los originales**: se
generan con `scripts/build-piano-samples.mjs` a partir de los de
`assets/audio/piano/`.

1. **Completar la cromática.** El banco original trae una muestra cada 3
   semitonos (C, D♯, F♯, A). Cada semitono faltante se resamplea desde su
   muestra más cercana, como máximo **±1 semitono** — práctica estándar de un
   sampler, a esa distancia el timbre no se deforma de forma audible.
2. **+7 dB de ganancia**, igual para todos los archivos. Los originales pican
   entre −8 y −12 dBFS y en un móvil se oían muy bajos. La ganancia es única a
   propósito: normalizar archivo por archivo aplanaría la curva natural del
   piano, donde los agudos suenan menos que los graves.
3. **Recorte a 8 s** con fundido final de 1 s. Solo una nota mantenida llega
   tan lejos (a esa altura ya casi se apagó), y los originales duraban entre
   6 y 16 s.
4. **Recorte del silencio inicial** (10–15 ms de aire antes del martillo):
   cada archivo empieza 2 ms antes de su ataque, con un fundido de entrada
   de ese largo.
5. **Formato FLAC** (sin pérdida, 44,1 kHz, 16 bits, estéreo) en vez de MP3:
   el MP3 siempre antepone silencio de códec, y con él las notas sonaban
   tarde respecto del metrónomo.

Resultado: **cromático C4–C6** (MIDI 60–84), 25 archivos, uno por semitono.

### Sonido de las figuras — piano + órgano

`assets/audio/figure/G4.flac` es una mezcla generada con
`scripts/build-figure-tone.mjs`: el SOL4 del piano de arriba (Salamander,
CC BY 3.0) y un órgano de **Versilian Community Sample Library** (Versilian
Studios), Renaissance Organ 8', `RenOrgan_8foot_Room_F#3_rr1.wav`, subido un
semitono.

- Licencia del órgano: **CC0 1.0**
  (<https://creativecommons.org/publicdomain/zero/1.0/>). No exige atribución;
  se acredita igual por transparencia.
- Fuente: <https://github.com/sgossner/VCSL>
- Muestra usada: `assets/audio/organ/Fs4.flac`

### Efectos de los ejercicios — Pixabay

`assets/audio/effects/` (`success`, `error`, `cleared`, `failed`): efectos de
Pixabay bajo la **Licencia de contenido de Pixabay**
(<https://pixabay.com/service/license-summary/>). No exige atribución y permite
el uso comercial dentro de una app; se acreditan igual por transparencia. La
licencia prohíbe redistribuirlos sueltos ("Standalone"): están en el repo solo
como parte del código de la app, no para descargarlos por separado.

### Por qué offline y no transponiendo en el dispositivo

Afinar en caliente con `setPlaybackRate` (expo-audio) no se aplica desde la
muestra 0: ExoPlayer propaga el rate de forma asíncrona en su hilo de
reproducción, así que las notas intermedias arrancaban con la altura de la
muestra cruda y "se corregían solas" a mitad del ataque. Haciendo el resampleo
antes de compilar, el motor reproduce siempre a rate 1 y ese fallo no puede
ocurrir.
