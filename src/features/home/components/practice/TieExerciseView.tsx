import { LessonAnswer, tiedFigures, TieExercise } from '@/domain/lessons';

import { MarkByEarView } from './MarkByEarView';
import { ExerciseViewProps } from './types';

const toAnswer = (at: readonly number[]): LessonAnswer => ({ kind: 'tied', at });

/** Ligar lo que suena unido: tocar una nota la liga con la siguiente. */
export function TieExerciseView(props: ExerciseViewProps<TieExercise>) {
  const { figures } = props.exercise;
  return (
    <MarkByEarView
      {...props}
      write={(at) => tiedFigures(figures, at)}
      toAnswer={toAnswer}
      // La última no tiene con qué ligarse.
      canPress={(index) => index < figures.length - 1}
      itemHint="Toca para ligarla o soltarla"
      hint="Toca una nota para ligarla con la siguiente. Tócala de nuevo para soltarla."
      showDuration
    />
  );
}
