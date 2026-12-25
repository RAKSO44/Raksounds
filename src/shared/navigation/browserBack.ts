import { router } from 'expo-router';

/**
 * El "atrás" del navegador con las reglas del de Android: decide el manejador
 * registrado más tarde (la pantalla o el diálogo de arriba). Solo lo usan las
 * variantes `.web.ts` de este módulo.
 *
 * El navegador no deja cancelar un "atrás": avisa (`popstate`) cuando ya
 * retrocedió. Por eso se atiende antes que Expo Router (ver `listen`), se vuelve
 * a la entrada de la que se salió y, ya ahí, corre el manejador. Expo Router no
 * se entera, así que su historial y el del navegador siguen iguales.
 *
 * No se apilan entradas "guardia" al montar una pantalla: Expo Router escribe
 * la suya DESPUÉS de montarla, y la guardia quedaba debajo, sin proteger nada.
 */
type BackHandler = () => void;

/** Marcas propias en `history.state`, junto al `id` de Expo Router. */
interface EntryState {
  /** Entrada de apoyo bajo la raíz: existe solo para poder retroceder a ella. */
  raksoundFloor?: boolean;
  /** Entrada que ya tiene una de apoyo debajo. */
  raksoundRoot?: boolean;
}

/** Lo que se usa de la Navigation API, que no todos los navegadores traen. */
interface NavigationApi {
  currentEntry: { index: number } | null;
  addEventListener: (
    type: 'currententrychange',
    listener: (event: { navigationType: string | null }) => void,
  ) => void;
}

const handlers: BackHandler[] = [];
/** Lo que corre al completarse el regreso a la entrada de la que se salió. */
let afterReturn: BackHandler | null = null;
/** Posición en el historial de la entrada en la que se está. */
let position: number | undefined;
/** Expo Router está recorriendo el historial por su cuenta (ver `listen`). */
let routerMoving = false;
/** Lo que Expo Router espera a su propio recorrido antes de darlo por perdido. */
const ROUTER_MOVE_MS = 100;

function entryState(): EntryState {
  return (window.history.state as EntryState | null) ?? {};
}

function currentPosition(): number | undefined {
  const { navigation } = window as unknown as { navigation?: NavigationApi };
  return navigation?.currentEntry?.index;
}

/**
 * Cuántas entradas se acaba de mover el navegador: distingue "adelante" y los
 * saltos de varias (mantener pulsado "atrás"). Sin Navigation API se supone un
 * "atrás" simple, que es casi siempre lo que es.
 */
function takeStep(): number {
  const from = position;
  position = currentPosition();
  return from === undefined || position === undefined ? -1 : position - from;
}

function onPopState(event: PopStateEvent) {
  const step = takeStep();
  if (afterReturn !== null) {
    event.stopImmediatePropagation();
    const run = afterReturn;
    afterReturn = null;
    run();
    return;
  }
  // No es un "atrás" del usuario: navegar a una pestaña ya visitada hace que
  // Expo Router retroceda solo, y eso cerraba lo recién abierto en ella.
  if (routerMoving) {
    routerMoving = false;
    return;
  }
  const handler = handlers.at(-1);
  if (handler !== undefined && step !== 0) {
    event.stopImmediatePropagation();
    afterReturn = handler;
    browserGo(-step);
    return;
  }
  // La entrada de apoyo no es una pantalla: sin nada que cerrar, se sigue
  // retrocediendo hasta salir, como si no estuviera.
  if (step < 0 && entryState().raksoundFloor === true) {
    event.stopImmediatePropagation();
    window.history.back();
  }
}

/** El `history.go` del navegador, sin la marca que `listen` le pone al de Expo Router. */
let browserGo: (delta: number) => void = () => {};

/**
 * Corre al CARGAR el módulo, no al montar una pantalla: tiene que registrarse
 * antes que Expo Router. En Chrome los manejadores de `popstate` corren por
 * orden de registro y la fase de captura no los adelanta; si Expo Router va
 * primero, ya navegó cuando nos toca.
 */
function listen() {
  const { navigation } = window as unknown as { navigation?: NavigationApi };
  position = currentPosition();
  // Las entradas nuevas de Expo Router no dan `popstate`; los recorridos sí, y
  // de esos se encarga `takeStep`.
  navigation?.addEventListener('currententrychange', ({ navigationType }) => {
    if (navigationType !== 'traverse') position = currentPosition();
  });
  // `popstate` no dice quién movió el historial, y Expo Router usa `go`.
  browserGo = window.history.go.bind(window.history);
  window.history.go = (delta?: number) => {
    routerMoving = true;
    setTimeout(() => {
      routerMoving = false;
    }, ROUTER_MOVE_MS);
    browserGo(delta ?? 0);
  };
  window.addEventListener('popstate', onPopState);
}

/**
 * En la raíz no hay entrada anterior de la app, y un "atrás" con una tarjeta o
 * un panel abierto se iría del sitio. Se deja una de apoyo debajo.
 */
function ensureFloor() {
  if (router.canGoBack() || entryState().raksoundRoot === true) return;
  const state: unknown = window.history.state;
  const base = typeof state === 'object' ? state : {};
  window.history.replaceState({ ...base, raksoundFloor: true }, '');
  window.history.pushState({ ...base, raksoundFloor: false, raksoundRoot: true }, '');
}

/** Registra un manejador; devuelve cómo quitarlo. */
export function pushBackHandler(handler: BackHandler): () => void {
  ensureFloor();
  handlers.push(handler);
  return () => {
    const index = handlers.lastIndexOf(handler);
    if (index !== -1) handlers.splice(index, 1);
  };
}

// Al generar el HTML estático (Node) no hay navegador.
if (typeof document !== 'undefined') listen();
