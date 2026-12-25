import { Gesture } from 'react-native-gesture-handler';

/**
 * Cuánto puede moverse el dedo sin que el gesto se cancele, en px.
 *
 * Es holgado para que un dedo que se reacomoda sobre una tecla no la corte,
 * pero finito a propósito: al superarlo el gesto se cancela y el ScrollView de
 * la pantalla toma el control, de modo que arrastrar sigue haciendo scroll en
 * vez de quedarse pulsando el botón.
 */
export const PRESS_SLOP = 20;

/**
 * Tope de una pulsación que cede el gesto al scroll: más que cualquier nota
 * que se quiera mantener, pero finito (un `Tap` necesita un límite).
 */
const YIELDING_HOLD_LIMIT_MS = 600_000;

export interface PressGestureOptions {
  /**
   * `false` (por defecto): el gesto se GANA al apoyar el dedo (`LongPress` de
   * 0 ms). Es el note-on más directo, pero un arrastre que empieza sobre el
   * botón no llega al ScrollView.
   *
   * `true`: un `Tap`, que no se gana hasta levantar el dedo. La cara se hunde
   * y la nota suena igual al apoyar (`onBegin`), pero si el dedo empieza a
   * arrastrar el ScrollView se lleva el gesto y la pantalla hace scroll. Es el
   * arreglo de los módulos de la ruta, para pantallas que se desplazan y están
   * llenas de botones (la Librería).
   */
  yieldsToScroll?: boolean;
  enabled: boolean;
  onPressIn: () => void;
  /** Tap completo: solo si el gesto no se canceló. */
  onPress?: () => void;
  /** Siempre: al soltar o al cancelarse (una nota nunca se queda colgada). */
  onPressOut: () => void;
}

/**
 * `touchAction` del `GestureDetector` de todo lo que se toca dentro de una
 * pantalla que se desplaza (también los deslizadores horizontales). Solo cuenta
 * en web: por defecto gesture-handler pone `touch-action: none` en la vista y
 * el navegador del celular ya no desplaza la página si el dedo empieza encima,
 * aunque el gesto sea un `Tap`. Lo que se arrastra en vertical no lo lleva.
 */
export const SCROLL_TOUCH_ACTION = 'pan-y' as const;

/**
 * El gesto de pulsación de los botones con relieve (`PushButton`, teclas de
 * piano). Los callbacks corren en el hilo de JS, donde viven el audio y la
 * háptica.
 */
export function createPressGesture({
  yieldsToScroll = false,
  enabled,
  onPressIn,
  onPress,
  onPressOut,
}: PressGestureOptions) {
  if (yieldsToScroll) {
    return Gesture.Tap()
      .maxDistance(PRESS_SLOP)
      .maxDuration(YIELDING_HOLD_LIMIT_MS)
      .enabled(enabled)
      .runOnJS(true)
      .onBegin(onPressIn)
      .onEnd((_event, success) => {
        if (success) onPress?.();
      })
      .onFinalize(onPressOut);
  }
  return (
    Gesture.LongPress()
      // minDuration(0) hace que se active al tocar, no tras una espera: es lo
      // que da el note-on inmediato de una tecla.
      .minDuration(0)
      // Sin límite de duración: la tecla puede mantenerse pulsada indefinidamente.
      .maxDistance(PRESS_SLOP)
      .enabled(enabled)
      .runOnJS(true)
      .onStart(onPressIn)
      // `success` es false si el dedo salió del botón: ahí no cuenta como tap.
      .onEnd((_event, success) => {
        if (success) onPress?.();
      })
      // Corre siempre (soltado o cancelación), así una nota nunca se queda
      // sonando porque el gesto se interrumpió.
      .onFinalize(onPressOut)
  );
}
