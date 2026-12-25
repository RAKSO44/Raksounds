/**
 * @jest-environment jsdom
 */
import type { useGhostClickGuard as UseGhostClickGuard } from '../useGhostClickGuard';

// Sin renderizador de DOM en el proyecto: el efecto corre al llamar al hook.
let mockCleanup: (() => void) | undefined;
jest.mock('react', () => ({
  ...jest.requireActual<object>('react'),
  useEffect: (effect: () => (() => void) | undefined) => {
    mockCleanup = effect();
  },
}));

const { useGhostClickGuard } = jest.requireActual<{
  useGhostClickGuard: typeof UseGhostClickGuard;
}>('../useGhostClickGuard.web');

function button(): { element: HTMLElement; onClick: jest.Mock } {
  const element = document.createElement('div');
  element.setAttribute('role', 'button');
  element.appendChild(document.createElement('span'));
  const onClick = jest.fn();
  element.addEventListener('click', onClick);
  document.body.appendChild(element);
  return { element, onClick };
}

const pointerDown = (target: Element) =>
  target.dispatchEvent(new Event('pointerdown', { bubbles: true, composed: true }));
const click = (target: Element, detail = 1) =>
  target.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, detail }));

describe('useGhostClickGuard (web)', () => {
  beforeEach(() => useGhostClickGuard());
  afterEach(() => {
    mockCleanup?.();
    document.body.innerHTML = '';
  });

  it('deja pasar el clic sobre lo que se tocó', () => {
    const { element, onClick } = button();
    pointerDown(element.firstElementChild!);
    click(element);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('descarta el clic que cae en otro botón al cerrarse la pantalla', () => {
    const closed = button();
    const below = button();
    pointerDown(closed.element);
    closed.element.remove();
    click(below.element);
    expect(below.onClick).not.toHaveBeenCalled();
  });

  it('no toca los clics de teclado o lector de pantalla', () => {
    const touched = button();
    const focused = button();
    pointerDown(touched.element);
    click(focused.element, 0);
    expect(focused.onClick).toHaveBeenCalledTimes(1);
  });
});
