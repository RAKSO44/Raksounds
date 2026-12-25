import { useCallback, useEffect, useRef, useState } from 'react';
import { Easing, SharedValue, useSharedValue, withTiming } from 'react-native-reanimated';

import { MicrophoneFrame } from '@/domain/audio';
import { readPitchFrame } from '@/domain/pitch';
import {
  heldFraction,
  isSilenceExpired,
  LIVE_TUNING_START,
  LiveTuningCue,
  liveTuningCue,
  stepLiveTuning,
  tuningGaugeReading,
} from '@/domain/singing';
import { motion } from '@/shared/theme';
// Punto de composición con la implementación real del micrófono.
import { microphone } from '@/infrastructure/audio/microphone';

/**
 * - `idle`: no se está reintentando.
 * - `starting`: abriendo el micrófono.
 * - `listening`: la aguja sigue a la voz.
 * - `done`: se mantuvo la nota afinada el tiempo pedido.
 */
export type LiveTuningStatus = 'idle' | 'starting' | 'listening' | 'done';

export interface LiveTuning {
  status: LiveTuningStatus;
  cue: LiveTuningCue;
  /** El último intento no pudo abrir el micrófono. */
  failed: boolean;
  /** Posición de la aguja en [0, 1] (ver `tuningGaugeReading`). */
  position: SharedValue<number>;
  /** Parte del tiempo ya mantenida, en [0, 1]. */
  held: SharedValue<number>;
  start: (targetMidi: number) => void;
  /** Cierra el micrófono y vuelve a `idle` (también tras `done`). */
  reset: () => void;
}

const FOLLOW = { duration: motion.micLevel, easing: Easing.linear };

/**
 * Reintento guiado tras fallar: el micrófono queda abierto y cada bloque mueve
 * la aguja, hasta sostener la nota afinada. Las reglas (cuánto sostenerla, qué
 * se perdona) son del dominio (`liveTuning`); aquí solo se orquesta.
 */
export function useLiveTuning(onCorrected: (centsOff: number) => void): LiveTuning {
  const [status, setStatus] = useState<LiveTuningStatus>('idle');
  const [cue, setCue] = useState<LiveTuningCue>('sing');
  const [failed, setFailed] = useState(false);
  const position = useSharedValue(0.5);
  const held = useSharedValue(0);

  const onCorrectedRef = useRef(onCorrected);
  useEffect(() => {
    onCorrectedRef.current = onCorrected;
  }, [onCorrected]);

  // Identifica al intento en curso: un bloque o una apertura que lleguen tarde,
  // de un intento ya cerrado, se reconocen porque su número ya no es el actual.
  const attempt = useRef(0);
  // Abrir mientras el cierre anterior sigue en marcha lo dejaría a medias.
  const closing = useRef<Promise<void>>(Promise.resolve());

  const close = useCallback(() => {
    attempt.current += 1;
    closing.current = microphone.stop();
  }, []);

  const reset = useCallback(() => {
    close();
    setStatus('idle');
    setFailed(false);
  }, [close]);

  const start = useCallback(
    (targetMidi: number) => {
      attempt.current += 1;
      const current = attempt.current;
      let state = LIVE_TUNING_START;
      let elapsedMs = 0;
      // eslint-disable-next-line react-hooks/immutability -- mutar .value es la API de shared values de reanimated
      position.value = 0.5;
      // eslint-disable-next-line react-hooks/immutability -- ídem
      held.value = 0;
      setCue('sing');
      setFailed(false);
      setStatus('starting');

      const onFrame = ({ samples, sampleRate }: MicrophoneFrame) => {
        if (current !== attempt.current) return;
        elapsedMs += (samples.length / sampleRate) * 1000;
        state = stepLiveTuning(state, readPitchFrame(samples, sampleRate, elapsedMs), targetMidi);

        // Sin voz la aguja se queda donde estaba: volver sola al centro
        // parecería una nota afinada.
        if (state.centsOff !== null) {
          position.value = withTiming(tuningGaugeReading(state.centsOff).position, FOLLOW);
        }
        held.value = withTiming(heldFraction(state), FOLLOW);
        setStatus('listening');
        setCue(liveTuningCue(state));

        if (heldFraction(state) >= 1) {
          close();
          setStatus('done');
          onCorrectedRef.current(state.centsOff ?? 0);
        } else if (isSilenceExpired(state)) {
          reset();
        }
      };

      closing.current
        .then(() => (current === attempt.current ? microphone.start(onFrame) : null))
        .then((result) => {
          if (result === null) return;
          if (current !== attempt.current) {
            // Se cerró mientras se abría: que no quede escuchando.
            if (result === 'started') closing.current = microphone.stop();
            return;
          }
          if (result === 'started') return;
          setStatus('idle');
          setFailed(true);
        });
    },
    [position, held, close, reset],
  );

  // Salir con el micrófono abierto no debe dejarlo escuchando.
  useEffect(
    () => () => {
      attempt.current += 1;
      microphone.stop();
    },
    [],
  );

  return { status, cue, failed, position, held, start, reset };
}
