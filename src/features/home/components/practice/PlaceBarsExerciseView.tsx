import { useCallback, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { FIGURE_DEMO_BPM, meterPulse, PlaceBarsExercise, placeBarsStarts } from '@/domain/lessons';
import { barUnitsOf, noteItem } from '@/domain/rhythm';
import { spacing, typography, useTheme } from '@/shared/theme';

import { useBarPlayback } from '../../hooks/useBarPlayback';
import { BarPlayer } from '../BarPlayer';
import { BarLineLook, BarSlotsLine } from '../notation/BarSlotsLine';
import { ExercisePrompt } from './ExercisePrompt';
import { ExerciseViewProps } from './types';

/**
 * Poner las barras de compás: se toca entre dos pulsos (o figuras) para poner
 * una y se vuelve a tocar para quitarla. No se dice cuántas van. Al corregir,
 * las buenas en verde, las que sobran en rojo y las que faltaban en morado.
 *
 * Los acentos dicen dónde va cada barra: solo en los de oído se pueden
 * escuchar antes de responder; en los demás, al corregir.
 */
export function PlaceBarsExerciseView({
  exercise,
  revealed,
  player,
  onAnswer,
}: ExerciseViewProps<PlaceBarsExercise>) {
  const { colors } = useTheme();
  const { meter, bars, figures, byEar } = exercise;
  const [placed, setPlaced] = useState<readonly number[]>([]);
  // Por el mismo reproductor que lo demás: solo suena una cosa a la vez.
  const playback = useBarPlayback(player);
  const capacity = bars * barUnitsOf(meter);

  const toggle = useCallback(
    (at: number) => {
      const next = placed.includes(at) ? placed.filter((other) => other !== at) : [...placed, at];
      setPlaced(next);
      onAnswer(next.length === 0 ? null : { kind: 'bar-lines', at: next });
    },
    [placed, onAnswer],
  );

  const looks = new Map<number, BarLineLook>();
  if (revealed) exercise.answer.forEach((at) => looks.set(at, 'missing'));
  placed.forEach((at) =>
    looks.set(at, !revealed ? 'placed' : exercise.answer.includes(at) ? 'correct' : 'wrong'),
  );

  return (
    <View style={styles.container}>
      <ExercisePrompt exercise={exercise} />

      <BarSlotsLine
        meter={meter}
        starts={placeBarsStarts(exercise)}
        capacity={capacity}
        figures={figures}
        barLines={looks}
        showSignature={exercise.showSignature}
        showCount={exercise.showCount}
        showStrength={revealed}
        playhead={playback.playhead}
        onToggle={revealed ? undefined : toggle}
      />

      {(byEar || revealed) && (
        <BarPlayer
          playing={playback.playhead !== null}
          disabled={!playback.ready}
          hint={revealed ? 'Escucha cómo suena.' : 'Escucha dónde cae el pulso fuerte.'}
          onPlay={() => {
            if (figures === null) playback.playPulses(meter, bars, FIGURE_DEMO_BPM);
            else {
              playback.play(
                figures.map((id) => noteItem(id)),
                { ...meterPulse(meter), lengthUnits: capacity },
              );
            }
          }}
          onStop={playback.stop}
        />
      )}

      {!revealed && (
        <Text style={[styles.hint, { color: colors.textSecondary }]}>
          Toca un punto para poner una barra. Tócala de nuevo para quitarla.
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.lg,
  },
  hint: {
    ...typography.caption,
    textAlign: 'center',
  },
});
