/**
 * @jest-environment jsdom
 */
import type { pushBackHandler as PushBackHandler } from '../browserBack';

const mockCanGoBack = jest.fn(() => true);
jest.mock('expo-router', () => ({ router: { canGoBack: () => mockCanGoBack() } }));

const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * El recorrido del historial es asíncrono. Se espera a que `listener` corra, no
 * un tiempo fijo: con la máquina cargada no alcanzaba. El margen final deja ver
 * una llamada de más.
 */
const settle = async (listener: jest.Mock) => {
  for (let tries = 0; listener.mock.calls.length === 0 && tries < 200; tries++) await pause(10);
  await pause(20);
};

// El módulo se registra al cargarse, ANTES que el oyente que hace de Expo Router.
const { pushBackHandler } = jest.requireActual<{ pushBackHandler: typeof PushBackHandler }>(
  '../browserBack',
);
const routerListener = jest.fn();
window.addEventListener('popstate', routerListener);

describe('browserBack (jsdom no trae Navigation API)', () => {
  let removers: (() => void)[] = [];
  const push = (handler: () => void) => {
    const remove = pushBackHandler(handler);
    removers.push(remove);
    return remove;
  };

  beforeEach(() => {
    mockCanGoBack.mockReturnValue(true);
    window.history.pushState({ id: 'home' }, '', '/');
    window.history.pushState({ id: 'theory' }, '', '/teoria');
    routerListener.mockClear();
  });

  afterEach(() => {
    removers.forEach((remove) => remove());
    removers = [];
  });

  it('corre el manejador, sigue en la misma entrada y el router no se entera', async () => {
    const handler = jest.fn();
    push(handler);
    window.history.back();
    await settle(handler);
    expect(handler).toHaveBeenCalledTimes(1);
    expect(window.location.pathname).toBe('/teoria');
    expect(routerListener).not.toHaveBeenCalled();
  });

  it('atiende solo el último registrado y, al quitarlo, el anterior', async () => {
    const screen = jest.fn();
    const dialog = jest.fn();
    push(screen);
    const closeDialog = push(dialog);
    window.history.back();
    await settle(dialog);
    expect(dialog).toHaveBeenCalledTimes(1);
    expect(screen).not.toHaveBeenCalled();

    closeDialog();
    window.history.back();
    await settle(screen);
    expect(screen).toHaveBeenCalledTimes(1);
    expect(dialog).toHaveBeenCalledTimes(1);
  });

  it('sin manejadores deja el "atrás" al router', async () => {
    window.history.back();
    await settle(routerListener);
    expect(window.location.pathname).toBe('/');
    expect(routerListener).toHaveBeenCalledTimes(1);
  });

  it('si es el router quien retrocede, no corre ningún manejador', async () => {
    const handler = jest.fn();
    push(handler);
    window.history.go(-1);
    await settle(routerListener);
    expect(handler).not.toHaveBeenCalled();
    expect(window.location.pathname).toBe('/');
    expect(routerListener).toHaveBeenCalledTimes(1);
  });

  it('en la raíz deja una sola entrada de apoyo y conserva el id del router', () => {
    mockCanGoBack.mockReturnValue(false);
    const before = window.history.length;
    push(jest.fn());
    push(jest.fn());
    expect(window.history.length).toBe(before + 1);
    expect(window.history.state).toMatchObject({ id: 'theory', raksoundRoot: true });
  });
});
