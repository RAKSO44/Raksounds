// Punto de composición con la implementación real de los efectos.
import { soundEffects } from '@/infrastructure/audio/soundEffects';
import { useSoundTrigger } from '@/shared/sound';

/** Efectos de acierto, error y fin de práctica en las lecciones. */
export const useLessonSounds = () => useSoundTrigger(soundEffects);
