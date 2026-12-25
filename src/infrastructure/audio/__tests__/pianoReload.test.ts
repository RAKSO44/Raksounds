import { AudioContext } from 'react-native-audio-api';

import { createPianoSamplerPlayer } from '../PianoSamplerPlayer';

const mockDecode = jest.fn();
jest.mock('react-native-audio-api', () => ({
  AudioContext: class {
    destination = {};
    createGain = () => ({ gain: { value: 1 }, connect: jest.fn(), disconnect: jest.fn() });
    createWaveShaper = () => ({ curve: null, connect: jest.fn(), disconnect: jest.fn() });
    decodeAudioData = mockDecode;
  },
}));

it('si la carga falla, la siguiente la reintenta en vez de quedarse muda', async () => {
  const player = createPianoSamplerPlayer(() => new AudioContext(), [{ midi: 60, source: 1 }]);
  mockDecode.mockRejectedValueOnce(new Error('sin memoria')).mockResolvedValue({});
  await expect(player.load()).rejects.toThrow('sin memoria');
  await expect(player.load()).resolves.toBeUndefined();
  // Con la carga hecha ya no se vuelve a decodificar.
  await player.load();
  expect(mockDecode).toHaveBeenCalledTimes(2);
});
