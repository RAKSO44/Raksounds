import { AudioBufferSourceNode, AudioContext } from 'react-native-audio-api';

import { IRecordingPlayer, Recording } from '@/domain/audio';
import { playbackGain, resample } from '@/domain/pitch';

/**
 * Reproduce la voz recién cantada, desde memoria, en el mismo contexto que el
 * piano: así se puede tocar la nota pedida encima y comparar.
 */
export function createRecordingPlayer(getContext: () => AudioContext): IRecordingPlayer {
  let current: AudioBufferSourceNode | null = null;

  const stop = () => {
    const source = current;
    current = null;
    if (source === null) return;
    try {
      source.stop();
      source.disconnect();
    } catch {
      /* ya había terminado */
    }
  };

  const play = ({ samples, sampleRate }: Recording, onEnded: () => void): boolean => {
    stop();
    try {
      const context = getContext();
      const data = new Float32Array(resample(samples, sampleRate, context.sampleRate));
      if (data.length === 0) return false;
      // El volumen va en las propias muestras: la voz sale al nivel del piano.
      const gain = playbackGain(data, context.sampleRate);
      for (let i = 0; i < data.length; i += 1) data[i] *= gain;

      const buffer = context.createBuffer(1, data.length, context.sampleRate);
      buffer.copyToChannel(data, 0);

      const source = context.createBufferSource();
      source.buffer = buffer;
      source.connect(context.destination);
      source.onEnded = () => {
        // Cortarla también dispara `onEnded`: solo cuenta si seguía siendo la actual.
        if (current !== source) return;
        current = null;
        onEnded();
      };
      source.start(context.currentTime);
      current = source;
      return true;
    } catch {
      return false;
    }
  };

  return { play, stop };
}
