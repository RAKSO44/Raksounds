import { useCallback, useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';

import { EXERCISE_PULSE, exerciseClip, FillBarExercise, judgeFilledBar } from '@/domain/lessons';
import {
  barItems,
  figureById,
  FigureId,
  FigureSpan,
  isFull,
  lockedBar,
  RhythmBar,
} from '@/domain/rhythm';
import { motion, spacing, typography, useTheme } from '@/shared/theme';

import { useBarPlayback } from '../../hooks/useBarPlayback';
import { ClipPlayer } from '../../hooks/useClipPlayer';
import { BarPlayer } from '../BarPlayer';
import { ListenButton } from '../ListenButton';
import { RhythmBarView } from '../notation/RhythmBarView';
import { FigurePlayground } from '../theory/FigurePlayground';
import { RichText } from '../theory/RichText';
import { ExercisePrompt } from './ExercisePrompt';
import { ExerciseViewProps } from './types';

/**
 * Llenar una barra con figuras: la misma barra de "¡Experimenta un poco!"
 * (tocar o arrastrar para poner, mantener para quitar, vista previa al
 * acercarse). Las figuras que ya traía no se quitan. "Comprobar" se habilita
 * con la barra llena; vale cualquier forma que cumpla la regla, y si no la
 * cumple se muestra una forma correcta debajo.
 *
 * Lo puesto se puede escuchar en cualquier momento, aunque falten figuras:
 * suena un compás solo, luego la barra entera (lo que falta, en silencio y
 * con el pulso) y el cierre, mientras una línea roja la recorre.
 *
 * En un dictado, el ritmo se escucha con el parlante (las veces que haga
 * falta) y al fallar se muestra lo que sonó. Siempre se recuerda cuánto dura
 * la barra: sin eso no hay con qué medir lo que se pone (ni lo que se oye).
 */
export function FillBarExerciseView({
  exercise,
  revealed,
  player,
  onAnswer,
}: ExerciseViewProps<FillBarExercise>) {
  const { colors } = useTheme();
  const [bar, setBar] = useState(() => lockedBar(exercise.capacity, exercise.given));
  const figures = bar.figures.map((figure) => figure.figure);
  // Por el mismo reproductor que lo demás: solo suena una cosa a la vez.
  const playback = useBarPlayback(player);
  const { stop } = playback;
  // La barra avisa cada cambio desde un efecto: el callback debe ser estable.
  const answer = useRef(onAnswer);
  useEffect(() => {
    answer.current = onAnswer;
  }, [onAnswer]);

  const handleChange = useCallback(
    (next: RhythmBar) => {
      setBar(next);
      // Lo que sonaba ya no es lo que hay en la barra.
      stop();
      const placed = next.figures.map((figure) => figure.figure);
      answer.current(isFull(next) ? { kind: 'bar', figures: placed } : null);
    },
    [stop],
  );

  const correct = judgeFilledBar(exercise, figures);
  const { rule } = exercise;
  const dictation = rule.kind === 'dictation' ? rule.figures : null;
  const lasts = exercise.capacity === figureById('whole').units;

  return (
    <View style={styles.container}>
      <View style={styles.head}>
        <ExercisePrompt exercise={exercise} />
        {lasts && (
          <View accessible accessibilityLabel="La barra dura una redonda">
            <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
              <RichText segments={['La barra dura una redonda ', { figure: 'whole' }]} centered />
            </View>
          </View>
        )}
      </View>

      {dictation !== null && (
        <View style={styles.listen}>
          <ListenButton
            accessibilityLabel="El ritmo"
            disabled={!player.ready}
            onPress={() => {
              stop();
              player.play(exerciseClip(dictation, { countIn: true }));
            }}
          />
        </View>
      )}

      <FigurePlayground
        palette={exercise.palette}
        given={exercise.given}
        disabled={revealed}
        onChange={handleChange}
        player={player}
        onSound={stop}
        playhead={playback.playhead}
      />

      <BarPlayer
        playing={playback.playhead !== null}
        disabled={figures.length === 0 || !playback.ready}
        hint={
          figures.length === 0
            ? 'Pon una figura para escuchar cómo va sonando.'
            : 'Escucha cómo suena lo que llevas.'
        }
        onPlay={() =>
          playback.play(barItems(bar), {
            ...EXERCISE_PULSE,
            countIn: true,
            lengthUnits: exercise.capacity,
          })
        }
        onStop={stop}
      />

      {!revealed && (
        <Text style={[styles.hint, { color: colors.textSecondary }]}>
          Toca o arrastra las figuras. Mantén presionada una para quitarla.
        </Text>
      )}

      {revealed && !correct && (
        <Animated.View entering={FadeIn.duration(motion.enter)} style={styles.example}>
          <Text style={[styles.exampleLabel, { color: colors.textSecondary }]}>
            {dictation !== null ? 'Lo que sonó:' : 'Una forma correcta:'}
          </Text>
          <ExampleBar
            capacity={exercise.capacity}
            figures={exercise.example}
            player={player}
            onSound={stop}
          />
        </Animated.View>
      )}
    </View>
  );
}

interface ExampleBarProps {
  capacity: number;
  figures: readonly FigureId[];
  player: ClipPlayer;
  /** Justo antes de que suene una figura (corta la reproducción de la barra). */
  onSound: () => void;
}

/** Una barra ya llena que solo se mira y se escucha (cada figura suena al tocarla). */
function ExampleBar({ capacity, figures, player, onSound }: ExampleBarProps) {
  const [width, setWidth] = useState(0);
  const [bar] = useState(() => lockedBar(capacity, figures));
  const play = useCallback(
    (span: FigureSpan) => {
      onSound();
      player.play(exerciseClip([span.figure]));
    },
    [player, onSound],
  );
  return (
    <View onLayout={(event) => setWidth(event.nativeEvent.layout.width)}>
      <RhythmBarView bar={bar} width={width} onPress={play} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.lg,
  },
  head: {
    gap: spacing.sm,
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
