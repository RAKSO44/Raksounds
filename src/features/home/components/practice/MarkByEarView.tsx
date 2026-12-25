import { useCallback, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';

import {
  isAnswerCorrect,
  LessonAnswer,
  meterClip,
  meterPulse,
  SilenceExercise,
  TieExercise,
} from '@/domain/lessons';
import { barUnitsOf, WrittenId, writtenItem } from '@/domain/rhythm';
import { motion, spacing, typography, useTheme } from '@/shared/theme';

import { useBarPlayback } from '../../hooks/useBarPlayback';
import { BarPlayer } from '../BarPlayer';
import { ListenButton } from '../ListenButton';
import { ScoreLine } from '../notation/ScoreLine';
import { ExercisePrompt } from './ExercisePrompt';
import { ExerciseViewProps } from './types';

interface MarkByEarViewProps extends ExerciseViewProps<SilenceExercise | TieExercise> {
  /** Lo escrito con estas notas (su posición) ya cambiadas. */
  write: (at: readonly number[]) => WrittenId[];
  toAnswer: (at: readonly number[]) => LessonAnswer;
  /** Cuáles se pueden cambiar (todas, si no se dice). */
  canPress?: (index: number) => boolean;
  /** Lo que hace tocar una, para el lector de pantalla. */
  itemHint: string;
  hint: string;
  /** Al fallar, bajo lo que sonó, su barra de duración. */
  showDuration?: boolean;
}

/**
 * Un compás lleno de notas y, con el parlante, el mismo con algo cambiado
 * (notas calladas, notas ligadas). Tocar una la cambia, y al revés, igual que
 * en la teoría. Lo que se lleva se puede escuchar para compararlo; al fallar,
 * debajo se escribe lo que sonó.
 */
export function MarkByEarView({
  exercise,
  revealed,
  player,
  onAnswer,
  write,
  toAnswer,
  canPress,
  itemHint,
  hint,
  showDuration = false,
}: MarkByEarViewProps) {
  const { colors } = useTheme();
  const { meter } = exercise;
  const [marked, setMarked] = useState<readonly number[]>([]);
  // Por el mismo reproductor que lo demás: solo suena una cosa a la vez.
  const playback = useBarPlayback(player);
  const { stop } = playback;

  const toggle = useCallback(
    (index: number) => {
      const next = marked.includes(index)
        ? marked.filter((other) => other !== index)
        : [...marked, index];
      setMarked(next);
      // Lo que sonaba ya no es lo que hay escrito.
      stop();
      onAnswer(next.length === 0 ? null : toAnswer(next));
    },
    [marked, stop, onAnswer, toAnswer],
  );

  const items = write(marked).map(writtenItem);
  const sounded = write(exercise.answer);
  const correct = isAnswerCorrect(exercise, toAnswer(marked));
  const line = { capacity: barUnitsOf(meter), meter, showTimeSignature: true } as const;

  return (
    <View style={styles.container}>
      <ExercisePrompt exercise={exercise} />

      <View style={styles.listen}>
        <ListenButton
          accessibilityLabel="El ritmo"
          disabled={!player.ready}
          onPress={() => {
            stop();
            player.play(meterClip(meter, sounded, { countIn: true }));
          }}
        />
      </View>

      <ScoreLine
        {...line}
        items={items}
        playhead={playback.playhead}
        onPressItem={revealed ? undefined : toggle}
        canPressItem={canPress}
        itemHint={itemHint}
      />

      <BarPlayer
        playing={playback.playhead !== null}
        disabled={!playback.ready}
        hint="Escucha cómo suena lo que llevas."
        onPlay={() => playback.play(items, { ...meterPulse(meter), countIn: true })}
        onStop={stop}
      />

      {!revealed && <Text style={[styles.hint, { color: colors.textSecondary }]}>{hint}</Text>}

      {revealed && !correct && (
        <Animated.View entering={FadeIn.duration(motion.enter)} style={styles.example}>
          <Text style={[styles.exampleLabel, { color: colors.textSecondary }]}>Lo que sonó:</Text>
          <ScoreLine {...line} items={sounded.map(writtenItem)} showDuration={showDuration} />
        </Animated.View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.lg,
  },
  listen: {
    flexDirection: 'row',
    justifyContent: 'center',
  },
  hint: {
    ...typography.caption,
    textAlign: 'center',
  },
  example: {
    gap: spacing.sm,
  },
  exampleLabel: {
    ...typography.sectionLabel,
    flexShrink: 0,
  },
});
