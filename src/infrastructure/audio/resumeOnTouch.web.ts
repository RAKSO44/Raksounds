import type { AudioContext } from 'react-native-audio-api';

/** Eventos en los que algún navegador permite encender el audio. */
const GESTURES = ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown'] as const;

/**
 * Mantiene vivo un contexto de audio en el navegador, que lo crea dormido si el
 * usuario aún no tocó la página (al recargar) y, en iPhone, lo vuelve a dormir
 * al cambiar de app. Chrome lo despierta solo con la primera nota; Safari no, y
 * la app se quedaba muda. Cada toque lo despierta si hace falta.
 */
export function resumeOnTouch(context: AudioContext): void {
  const resume = () => {
    if (context.state === 'running' || context.state === 'closed') return;
    // Si este toque no bastaba, lo intenta el siguiente.
    context.resume().catch(() => undefined);
  };
  GESTURES.forEach((type) => window.addEventListener(type, resume, true));
}
