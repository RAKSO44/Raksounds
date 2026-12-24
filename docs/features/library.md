# Librería

Una pantalla de exploración libre. El tipo se elige en dos niveles: familia
(Mayor / Menor) y, dentro de ella, cuatro subtipos en el mismo orden
(decisión 2026-12-09):

- Mayor: Escala natural mayor · Arpegio mayor · Escala armónica mayor ·
  Escala melódica mayor
- Menor: Escala natural menor · Arpegio menor · Escala armónica menor ·
  Escala melódica menor

La cabecera lleva ícono, "Librería" y el engranaje de Configuración; la escala
elegida ya no se indica ahí (pedido del usuario, 2026-12-24).

Reglas de negocio clave:

- **Ninguna escala/arpegio está atada a una nota fija.** El usuario elige la nota base
  (de las 12 notas) y el contenido se recalcula dinámicamente.
- Cada nota se representa como un **botón**. Al presionarlo, suena esa nota específica
  con timbre de **piano** (muestras reales, no síntesis) por defecto — más adelante habrá
  un ajuste en Configuraciones para cambiar el timbre, pero eso NO es parte de este MVP.
- Fórmulas de grados en semitonos desde la tónica:
  - Mayor: `[0,2,4,5,7,9,11]`
  - Mayor armónica: `[0,2,4,5,7,8,11]` (♭6)
  - Mayor melódica: `[0,2,4,5,7,8,10]` (♭6 y ♭7; definición moderna, una
    sola dirección — elegida por el usuario)
  - Menor natural: `[0,2,3,5,7,8,10]`
  - Menor armónica: `[0,2,3,5,7,8,11]`
  - Menor melódica (solo ascendente, confirmado por el usuario): `[0,2,3,5,7,9,11]`
  - Arpegio mayor: `[0,4,7,12]`
  - Arpegio menor: `[0,3,7,12]`
- Cada botón lleva debajo el número de su **grado**, no su posición: las escalas
  van de 1 a 8 y los arpegios son 1, 3, 5, 8.

Piano y scroll (2026-12-09):

- Bajo los botones de las notas hay un **piano de la tónica a su octava**
  (ampliado a la tecla blanca vecina si la tónica es negra:
  `tightKeyboardRange`). Todas las teclas suenan.
- Las teclas **no se pintan** (se probó con morado suave y no convenció al
  usuario, 2026-12-09): conservan su color de piano y cada nota de la escala
  lleva una **ficha redonda con su nombre** cerca del borde inferior, como
  en los diagramas de escalas. La tónica y su octava, en morado entero; el
  resto, en morado tenue con borde de marca (`pianoMarker*`, iguales en
  claro y oscuro porque las teclas son claras en ambos).
- Al elegir otro subtipo (o familia), la pantalla baja sola lo justo para
  ver todos los botones de las notas (`useRevealOnChange` + `useRevealScroll`).
- Los botones y teclas usan `yieldsToScroll` (`Tap` en vez de `LongPress`):
  un arrastre que empieza sobre ellos hace scroll, como en la ruta de aprendizaje.
