import { useCallback, useRef, useState } from 'react';
import { useSharedValue, withSequence, withTiming } from 'react-native-reanimated';

import {
  dropIndex,
  FigureId,
  figureSpans,
  fits,
  insertFigure,
  isFull,
  lockedBar,
  moveFigure,
  removeFigure,
  RhythmBar,
  toggleDot,
  toggleTie,
  WrittenId,
} from '@/domain/rhythm';
import { hapticError, hapticSuccess, hapticTap, hapticTick } from '@/shared/haptics';
import { controls, motion } from '@/shared/theme';

const NONE: readonly WrittenId[] = [];

/**
 * De dónde sale lo que se arrastra: la paleta (no se acaba; una figura o su
 * silencio) o la propia barra.
 */
export type DragSource =
  | { readonly kind: 'palette'; readonly figure: FigureId; readonly rest?: boolean }
  | { readonly kind: 'bar'; readonly key: number };

/** Cómo se ve lo arrastrado: qué figura, si es silencio y si lleva puntillo. */
export interface DraggedLook {
  readonly figure: FigureId;
  readonly rest: boolean;
  readonly dotted: boolean;
}

/**
 * Lo que hay que pasar una frontera entre dos sitios (en semicorcheas) para
 * que la vista previa cambie: con el dedo quieto justo en ella, la barra no
 * tiembla de un lado a otro.
 */
const PREVIEW_MARGIN = 0.25;

/** Lo arrastrado mostrado en su sitio, antes de soltarlo. */
interface Preview {
  readonly index: number;
  readonly bar: RhythmBar;
}

/** Sobre qué se calcula dónde cae: una figura colocada se quita primero. */
function baseOf(bar: RhythmBar, source: DragSource): RhythmBar {
  return source.kind === 'bar' ? removeFigure(bar, source.key) : bar;
}

/** La barra si lo arrastrado se suelta en `index`; `null` si no cabe. */
function placeAt(bar: RhythmBar, source: DragSource, index: number): RhythmBar | null {
  return source.kind === 'palette'
    ? insertFigure(bar, source.figure, index, { rest: source.rest === true })
    : moveFigure(bar, source.key, index);
}

const sameOrder = (a: RhythmBar, b: RhythmBar) =>
  a.figures.length === b.figures.length &&
  a.figures.every((placed, index) => placed.key === b.figures[index].key);

/**
 * Estado y reglas de la barra de "¡Experimenta un poco!". Las reglas son las
 * del dominio (`domain/rhythm/rhythmBar.ts`); aquí se decide cómo se SIENTE
 * cada cosa: un golpe suave al colocar, mover o quitar, un tic cada vez que
 * lo arrastrado encaja en otro sitio, la confirmación al llenarla y, si algo
 * no cabe, la barra tiembla con la háptica de error.
 *
 * Mientras se arrastra cerca de la barra, `shown` ya la muestra como quedaría
 * (`hover`); soltar aplica exactamente eso, y lejos de ella no cambia nada.
 *
 * `given` son figuras que la barra ya trae (un ejercicio a completar): no se
 * quitan ni se mueven, y querer quitarlas la hace temblar.
 */
export function useBarPlayground(capacity: number, given: readonly WrittenId[] = NONE) {
  const [bar, setBar] = useState<RhythmBar>(() => lockedBar(capacity, given));
  // Los gestos llaman desde fuera del render: leen siempre la barra actual.
  // Solo `commit` la cambia, y actualiza las dos a la vez.
  const current = useRef(bar);
  const [preview, setPreviewState] = useState<Preview | null>(null);
  const previewRef = useRef<Preview | null>(null);
  // Cerca de la barra con una figura que no cabe: soltarla la hace temblar.
  const nearMiss = useRef(false);
  const shake = useSharedValue(0);

  const setPreview = useCallback((next: Preview | null) => {
    previewRef.current = next;
    setPreviewState(next);
  }, []);

  const commit = useCallback((next: RhythmBar) => {
    const filled = isFull(next) && !isFull(current.current);
    current.current = next;
    setBar(next);
    if (filled) hapticSuccess();
    else hapticTap();
  }, []);

  const reject = useCallback(() => {
    hapticError();
    // eslint-disable-next-line react-hooks/immutability -- mutar .value es la API de shared values de reanimated
    shake.value = withSequence(
      withTiming(-controls.shakeDistance, { duration: motion.shake }),
      withTiming(controls.shakeDistance, { duration: motion.shake }),
      withTiming(-controls.shakeDistance / 2, { duration: motion.shake }),
      withTiming(0, { duration: motion.shake }),
    );
  }, [shake]);

  /**
   * Pone una figura (o su silencio, con `rest`) en `index` (al final si se
   * omite), o tiembla si no cabe.
   */
  const add = useCallback(
    (figure: FigureId, index: number = current.current.figures.length, rest = false) => {
      const next = insertFigure(current.current, figure, index, { rest });
      if (next === null) reject();
      else commit(next);
    },
    [commit, reject],
  );

  /** Pone o quita el puntillo de una figura colocada; tiembla si ya no cabe. */
  const dot = useCallback(
    (key: number) => {
      const next = toggleDot(current.current, key);
      if (next === null) reject();
      else commit(next);
    },
    [commit, reject],
  );

  /**
   * Liga una figura colocada con la siguiente (o la desliga); tiembla si no
   * se puede: un silencio no se liga y hace falta una nota después.
   */
  const tie = useCallback(
    (key: number) => {
      const next = toggleTie(current.current, key);
      if (next === null) reject();
      else commit(next);
    },
    [commit, reject],
  );

  const remove = useCallback(
    (key: number) => {
      const placed = current.current.figures.find((figure) => figure.key === key);
      if (placed?.locked === true) reject();
      else commit(removeFigure(current.current, key));
    },
    [commit, reject],
  );

  /**
   * Lo arrastrado tiene su borde izquierdo en `position` (semicorcheas desde
   * el inicio de la barra), o está lejos de ella con `null`: muestra dónde
   * caería, o vuelve la barra a como estaba.
   */
  const hover = useCallback(
    (source: DragSource, position: number | null) => {
      const now = current.current;
      nearMiss.current =
        position !== null && source.kind === 'palette' && !fits(now, source.figure);
      if (position === null || nearMiss.current) {
        if (previewRef.current === null) return;
        // Se aleja: la barra vuelve a como estaba.
        setPreview(null);
        hapticTick();
        return;
      }
      const shownAt = previewRef.current?.index ?? null;
      // Una colocada empieza en su propio sitio: moverla cuenta desde ahí.
      const own =
        source.kind === 'bar' ? now.figures.findIndex(({ key }) => key === source.key) : null;
      const previous = shownAt ?? own;
      const index = dropIndex(baseOf(now, source), position, previous, PREVIEW_MARGIN);
      if (index === shownAt) return;
      const next = placeAt(now, source, index);
      setPreview(next === null ? null : { index, bar: next });
      // Encaja en un sitio nuevo y las demás se corren: se siente en el dedo.
      // Levantarla sin haberla movido de sitio, no.
      if (index !== previous) hapticTick();
    },
    [setPreview],
  );

  /** Suelta lo arrastrado: aplica la vista previa, si la había. */
  const drop = useCallback(
    (source: DragSource) => {
      const shown = previewRef.current;
      const missed = nearMiss.current;
      nearMiss.current = false;
      setPreview(null);
      if (shown === null) {
        if (missed) reject();
        return;
      }
      const next = placeAt(current.current, source, shown.index);
      if (next === null) reject();
      else if (!sameOrder(next, current.current)) commit(next);
      // Vuelve a su mismo sitio: no cambia nada, pero se siente que se soltó.
      else hapticTap();
    },
    [commit, reject, setPreview],
  );

  /** Cómo es lo arrastrado (una colocada puede no existir ya). */
  const lookOf = useCallback((source: DragSource): DraggedLook | null => {
    if (source.kind === 'palette') {
      return { figure: source.figure, rest: source.rest === true, dotted: false };
    }
    const placed = current.current.figures.find((candidate) => candidate.key === source.key);
    return placed === undefined
      ? null
      : { figure: placed.figure, rest: placed.rest === true, dotted: placed.dotted === true };
  }, []);

  /** Dónde empieza una figura colocada, en semicorcheas. */
  const startOf = useCallback(
    (key: number) => figureSpans(current.current).find((span) => span.key === key)?.start ?? 0,
    [],
  );

  return {
    bar,
    /** La barra a dibujar: con lo arrastrado ya en su sitio, si está cerca. */
    shown: preview?.bar ?? bar,
    previewing: preview !== null,
    shake,
    add,
    remove,
    dot,
    tie,
    hover,
    drop,
    lookOf,
    startOf,
  };
}
