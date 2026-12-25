import { IAudioPlayer } from '@/domain/audio';
import { FIGURE_DEMO_MIDI } from '@/domain/lessons';

import { sharedAudioContext } from './audioEngine';
import { createPianoSamplerPlayer } from './PianoSamplerPlayer';

/**
 * El sonido de las figuras: un golpe de piano que un órgano sostiene mientras
 * dura la nota. Con el piano solo, una redonda se apagaba antes del segundo
 * pulso y no se sabía si seguía.
 *
 * Es el mismo motor del piano con un banco de una sola nota, en el contexto
 * compartido: cada figura cae justo en su golpe del metrónomo. El archivo ya
 * sale nivelado con esos golpes (`scripts/build-figure-tone.mjs`).
 */
export const figurePlayer: IAudioPlayer = createPianoSamplerPlayer(sharedAudioContext, [
  { midi: FIGURE_DEMO_MIDI, source: require('../../../assets/audio/figure/G4.flac') },
]);
