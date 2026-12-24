import { useEffect } from 'react';

/** Lo que reacciona a un clic: los `Pressable`, los enlaces y los interruptores. */
const CLICKABLE = '[role], [tabindex], a, button, input';

/**
 * Descarta el clic "fantasma" del celular. Tras levantar el dedo, el navegador
 * manda además un `click` a lo que haya EN ESE MOMENTO bajo el punto. Nuestros
 * botones actúan al soltar (gesture-handler), así que si cierran la pantalla,
 * ese clic cae en la de debajo: "Continuar" del resultado abría la Librería.
 *
 * La regla: un clic solo cuenta sobre lo que el dedo tocó al apoyarse. Los que
 * no vienen de un puntero (teclado, lector de pantalla) no se tocan.
 */
export function useGhostClickGuard(): void {
  useEffect(() => {
    let touched: EventTarget[] | null = null;

    const onPointerDown = (event: PointerEvent) => {
      touched = event.composedPath();
    };
    const onClick = (event: MouseEvent) => {
      const path = touched;
      touched = null;
      if (path === null || event.detail === 0 || !(event.target instanceof Element)) return;
      const clicked = event.target.closest(CLICKABLE);
      if (clicked === null || path.includes(clicked)) return;
      event.stopImmediatePropagation();
      event.preventDefault();
    };

    window.addEventListener('pointerdown', onPointerDown, true);
    window.addEventListener('click', onClick, true);
    return () => {
      window.removeEventListener('pointerdown', onPointerDown, true);
      window.removeEventListener('click', onClick, true);
    };
  }, []);
}
