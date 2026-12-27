import { useCallback, useMemo, useState } from 'react';

import {
  buildKeyboard,
  buildScale,
  CHROMATIC_ROOTS,
  defaultTypeOfFamily,
  familyOf,
  NoteName,
  Scale,
  ScaleDegree,
  ScaleFamily,
  ScaleType,
  KeyboardLayout,
  tightKeyboardRange,
} from '@/domain/music-theory';
// Punto de composición entre el dominio musical y la implementación real de
// audio: la Librería consume el motor compartido de `infrastructure/audio`, el
// mismo que usan los Ejercicios (las muestras precargadas deben sobrevivir a la
// navegación y no duplicarse por pantalla).
import { pianoPlayer } from '@/infrastructure/audio/pianoPlayer';
import { useHeldVoices, useLoaded } from '@/shared/sound';
import { recordScaleNote } from '@/shared/usage';

/**
 * Octava por defecto de la tónica. C4–B4 es cómodo como referencia inicial;
 * un selector de octava (para voces graves/agudas) llegará con Configuraciones.
 */
const DEFAULT_ROOT_OCTAVE = 4;

export interface ScalePlayer {
  root: NoteName;
  setRoot: (root: NoteName) => void;
  /** Familia tonal seleccionada (Mayor/Menor); derivada del subtipo actual. */
  family: ScaleFamily;
  /** Cambia de familia y selecciona su primer subtipo. */
  setFamily: (family: ScaleFamily) => void;
  scaleType: ScaleType;
  setScaleType: (type: ScaleType) => void;
  scale: Scale;
  /** false hasta que las muestras terminan de precargar. */
  ready: boolean;
  /** El dedo toca la tecla: la nota empieza a sonar. */
  pressDegree: (degree: ScaleDegree) => void;
  /** El dedo suelta la tecla: la nota se libera gradualmente. */
  releaseDegree: (degree: ScaleDegree) => void;
  /** El piano bajo los botones: de la tónica a su octava. */
  keyboard: KeyboardLayout;
  /** Cualquier tecla del piano, sea de la escala o no. */
  pressKey: (midi: number) => void;
  releaseKey: (midi: number) => void;
}

interface ScalePlayerOptions {
  /** Anota en el uso las escalas que se tocan. */
  recordsUsage?: boolean;
}

export function useScalePlayer({ recordsUsage = true }: ScalePlayerOptions = {}): ScalePlayer {
  const [root, setRoot] = useState<NoteName>(CHROMATIC_ROOTS[0]);
  const [scaleType, setScaleType] = useState<ScaleType>('major');
  const ready = useLoaded(pianoPlayer);
  const { press: hold, release } = useHeldVoices(pianoPlayer);

  // La familia es un derivado del subtipo: no duplicamos estado.
  const family = familyOf(scaleType);
  const setFamily = useCallback((next: ScaleFamily) => setScaleType(defaultTypeOfFamily(next)), []);

  const scale = useMemo(() => buildScale(root, DEFAULT_ROOT_OCTAVE, scaleType), [root, scaleType]);
  // El rango sigue a la tónica (no al tipo): cambiar de escala solo cambia
  // qué teclas se resaltan, no el tamaño del piano.
  const rootMidi = scale.degrees[0].midi;
  const keyboard = useMemo(() => {
    const { low, high } = tightKeyboardRange([rootMidi, rootMidi + 12]);
    return buildKeyboard(low, high);
  }, [rootMidi]);

  // La clave es la tecla (un botón de grado o una del piano), no la altura.
  const press = useCallback(
    (id: string, midi: number) => {
      if (!ready) return;
      hold(id, [midi]);
      if (recordsUsage) recordScaleNote(scaleType, root);
    },
    [ready, hold, recordsUsage, scaleType, root],
  );

  const pressDegree = useCallback(
    (degree: ScaleDegree) => press(`degree-${degree.degreeIndex}`, degree.midi),
    [press],
  );
  const releaseDegree = useCallback(
    (degree: ScaleDegree) => release(`degree-${degree.degreeIndex}`),
    [release],
  );
  const pressKey = useCallback((midi: number) => press(`key-${midi}`, midi), [press]);
  const releaseKey = useCallback((midi: number) => release(`key-${midi}`), [release]);

  return {
    root,
    setRoot,
    family,
    setFamily,
    scaleType,
    setScaleType,
    scale,
    ready,
    pressDegree,
    releaseDegree,
    keyboard,
    pressKey,
    releaseKey,
  };
}
