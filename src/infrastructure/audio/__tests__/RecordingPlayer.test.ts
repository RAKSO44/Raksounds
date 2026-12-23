import { AudioContext } from 'react-native-audio-api';

import { createRecordingPlayer } from '../RecordingPlayer';

jest.mock('react-native-audio-api', () => ({}));

function fakeContext() {
  const sources: {
    start: jest.Mock;
    stop: jest.Mock;
    connect: jest.Mock;
    disconnect: jest.Mock;
    onEnded?: () => void;
  }[] = [];
  const copyToChannel = jest.fn();
  const context = {
    sampleRate: 48000,
    currentTime: 0,
    destination: {},
    createBuffer: jest.fn(() => ({ copyToChannel })),
    createBufferSource: () => {
      const source = {
        start: jest.fn(),
        stop: jest.fn(),
        connect: jest.fn(),
        disconnect: jest.fn(),
      };
      sources.push(source);
      return source;
    },
  };
  // El doble solo implementa lo que usa el reproductor.
  return { context: context as unknown as AudioContext, sources, copyToChannel, raw: context };
}

const RECORDING = { samples: new Float32Array(44100).fill(0.1), sampleRate: 44100 };

describe('RecordingPlayer', () => {
  it('suena a la frecuencia del contexto y con el pico nivelado', () => {
    const { context, sources, copyToChannel, raw } = fakeContext();
    expect(createRecordingPlayer(() => context).play(RECORDING, jest.fn())).toBe(true);

    expect(raw.createBuffer).toHaveBeenCalledWith(1, 48000, 48000);
    expect(copyToChannel.mock.calls[0][0][100]).toBeCloseTo(0.5);
    expect(sources[0].start).toHaveBeenCalled();
  });

  it('avisa al terminar sola, no al cortarla', () => {
    const { context, sources } = fakeContext();
    const player = createRecordingPlayer(() => context);
    const onEnded = jest.fn();

    player.play(RECORDING, onEnded);
    player.stop();
    sources[0].onEnded?.();
    expect(sources[0].stop).toHaveBeenCalled();
    expect(onEnded).not.toHaveBeenCalled();

    player.play(RECORDING, onEnded);
    sources[1].onEnded?.();
    expect(onEnded).toHaveBeenCalledTimes(1);
  });

  it('un fallo del motor no lanza', () => {
    const player = createRecordingPlayer(() => {
      throw new Error('sin audio');
    });
    expect(player.play(RECORDING, jest.fn())).toBe(false);
    expect(() => player.stop()).not.toThrow();
  });
});
