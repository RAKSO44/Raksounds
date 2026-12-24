import type { AudioContext } from 'react-native-audio-api';

/** En nativo el audio no depende de que el usuario toque nada. */
export function resumeOnTouch(_context: AudioContext): void {}
