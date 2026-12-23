import { IRecordingPlayer } from '@/domain/audio';

import { sharedAudioContext } from './audioEngine';
import { createRecordingPlayer } from './RecordingPlayer';

/** Única instancia: solo suena una grabación a la vez. */
export const voicePlayback: IRecordingPlayer = createRecordingPlayer(sharedAudioContext);
