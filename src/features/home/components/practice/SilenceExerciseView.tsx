import { LessonAnswer, silencedFigures, SilenceExercise } from '@/domain/lessons';

import { MarkByEarView } from './MarkByEarView';
import { ExerciseViewProps } from './types';

const toAnswer = (at: readonly number[]): LessonAnswer => ({ kind: 'silenced', at });

/** Silenciar lo que no suena: tocar una nota la cambia por su silencio. */
export function SilenceExerciseView(props: ExerciseViewProps<SilenceExercise>) {
  return (
    <MarkByEarView
      {...props}
      write={(at) => silencedFigures(props.exercise.figures, at)}
      toAnswer={toAnswer}
      itemHint="Toca para cambiarla"
      hint="Toca una figura para cambiarla por su silencio. Tócala de nuevo para que suene."
    />
  );
}
