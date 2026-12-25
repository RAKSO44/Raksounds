import { useCallback, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';

import {
  isAnswerCorrect,
  meterClip,
  meterPulse,
  silencedFigures,
  SilenceExercise,
} from '@/domain/lessons';
import { barUnitsOf, writtenItem } from '@/domain/rhythm';
import { motion, spacing, typography, useTheme } from '@/shared/theme';

import { useBarPlayback } from '../../hooks/useBarPlayback';
import { BarPlayer } from '../BarPlayer';
import { ListenButton } from '../ListenButton';
import { ScoreLine } from '../notation/ScoreLine';
import { ExercisePrompt } from './ExercisePrompt';
import { ExerciseViewProps } from './types';

/**
 * Silenciar lo que no suena: un compás lleno de notas y, con el parlante, el
 * mismo con algunas calladas. Tocar una la cambia por su silencio (y al
 * revés), igual que en la teoría. Lo que se lleva se puede escuchar para
 * compararlo; al fallar, debajo se escribe lo que sonó.
 */
export function SilenceExerciseView({
  exercise,
  revealed,
  player,
  onAnswer,
}: ExerciseViewProps<SilenceExercise>) {
  const { colors } = useTheme();
  const { meter, figures } = exercise;
  const [silent, setSilent] = useState<readonly number[]>([]);
  // Por el mismo reproductor que lo demás: solo suena una cosa a la vez.
  const playback = useBarPlayback(player);
  const { stop } = playback;

  const toggle = useCallback(
    (index: number) => {
      const next = silent.includes(index)
        ? silent.filter((other) => other !== index)
        : [...silent, index];
      setSilent(next);
      // Lo que sonaba ya no es lo que hay escrito.
      stop();
      onAnswer(next.length === 0 ? null : { kind: 'silenced', at: next });
    },
    [silent, stop, onAnswer],
  );

  const items = silencedFigures(figures, silent).map(writtenItem);
  const sounded = silencedFigures(figures, exercise.answer);
  const correct = isAnswerCorrect(exercise, { kind: 'silenced', at: silent });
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
        itemHint="Toca para cambiarla"
      />

      <BarPlayer
        playing={playback.playhead !== null}
        disabled={!playback.ready}
        hint="Escucha cómo suena lo que llevas."
        onPlay={() => playback.play(items, { ...meterPulse(meter), countIn: true })}
        onStop={stop}
      />

      {!revealed && (
        <Text style={[styles.hint, { color: colors.textSecondary }]}>
          Toca una figura para cambiarla por su silencio. Tócala de nuevo para que suene.
        </Text>
      )}

      {revealed && !correct && (
        <Animated.View entering={FadeIn.duration(motion.enter)} style={styles.example}>
          <Text style={[styles.exampleLabel, { color: colors.textSecondary }]}>Lo que sonó:</Text>
          <ScoreLine {...line} items={sounded.map(writtenItem)} />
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
