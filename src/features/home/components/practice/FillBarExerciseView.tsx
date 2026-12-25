import { useCallback, useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';

import {
  EXERCISE_PULSE,
  exerciseClip,
  FillBarExercise,
  judgeFilledBar,
  meterClip,
  meterPulse,
} from '@/domain/lessons';
import {
  barItems,
  figureById,
  FigureSpan,
  isFull,
  lockedBar,
  Meter,
  Prolongation,
  RhythmBar,
  WrittenId,
  writtenIdOf,
} from '@/domain/rhythm';
import { motion, spacing, typography, useTheme } from '@/shared/theme';

import { useBarPlayback } from '../../hooks/useBarPlayback';
import { BarPlayer } from '../BarPlayer';
import { ListenButton } from '../ListenButton';
import { BAR_HEIGHT, BAR_LINE_Y } from '../notation/FigureBox';
import { RhythmBarView } from '../notation/RhythmBarView';
import { TimeSignature, TIME_SIGNATURE_WIDTH } from '../notation/TimeSignature';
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
 * con el pulso), mientras una línea roja la recorre.
 *
 * En un dictado, el ritmo se escucha con el parlante (las veces que haga
 * falta) y al fallar se muestra lo que sonó. Siempre se recuerda cuánto dura
 * la barra: sin eso no hay con qué medir lo que se pone (ni lo que se oye).
 *
 * Con un compás (Módulo 4), eso lo dice su indicador, escrito a la izquierda.
 */
export function FillBarExerciseView({
  exercise,
  revealed,
  player,
  onAnswer,
}: ExerciseViewProps<FillBarExercise>) {
  const { colors } = useTheme();
  const [bar, setBar] = useState(() => lockedBar(exercise.capacity, exercise.given));
  const figures = barItems(bar).map(writtenIdOf);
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
      const placed = barItems(next).map(writtenIdOf);
      answer.current(isFull(next) ? { kind: 'bar', figures: placed } : null);
    },
    [stop],
  );

  const correct = judgeFilledBar(exercise, figures);
  const { rule, meter } = exercise;
  const dictation = rule.kind === 'dictation' ? rule.figures : null;
  const lasts = meter === undefined && exercise.capacity === figureById('whole').units;
  const clipOf = (ids: readonly WrittenId[], countIn = false) =>
    meter === undefined ? exerciseClip(ids, { countIn }) : meterClip(meter, ids, { countIn });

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
              player.play(clipOf(dictation, true));
            }}
          />
        </View>
      )}

      <FigurePlayground
        palette={exercise.palette}
        capacity={exercise.capacity}
        meter={meter}
        given={exercise.given}
        tools={exercise.tools}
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
            ...(meter === undefined ? EXERCISE_PULSE : meterPulse(meter)),
            countIn: true,
            lengthUnits: exercise.capacity,
          })
        }
        onStop={stop}
      />

      {!revealed && (
        <Text style={[styles.hint, { color: colors.textSecondary }]}>
          Toca o arrastra las figuras. Mantén presionada una para quitarla.
          {exercise.tools !== undefined && ` ${toolsHint(exercise.tools)}`}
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
            meter={meter}
            onPlay={(written) => {
              stop();
              player.play(clipOf([written]));
            }}
          />
        </Animated.View>
      )}
    </View>
  );
}

const TOOL_HINTS: Record<Prolongation, string> = {
  dot: 'Puntillo',
  tie: 'Ligadura',
};

/** "Enciende Puntillo o Ligadura y toca una figura de la barra para ponérselo." */
function toolsHint(tools: readonly Prolongation[]): string {
  const names = tools.map((tool) => TOOL_HINTS[tool]).join(' o ');
  return `Enciende ${names} y toca una figura del compás.`;
}

interface ExampleBarProps {
  capacity: number;
  figures: readonly WrittenId[];
  /** El compás de la barra: su indicador va a la izquierda, como en la que se llena. */
  meter?: Meter;
  /** Tocar una figura: suena sola, cortando lo demás. */
  onPlay: (written: WrittenId) => void;
}

/** Una barra ya llena que solo se mira y se escucha (cada figura suena al tocarla). */
function ExampleBar({ capacity, figures, meter, onPlay }: ExampleBarProps) {
  const [width, setWidth] = useState(0);
  const [bar] = useState(() => lockedBar(capacity, figures));
  return (
    <View style={styles.exampleBar}>
      {meter !== undefined && (
        <View style={styles.signature}>
          <TimeSignature meter={meter} lineY={BAR_LINE_Y} />
        </View>
      )}
      <View
        style={styles.exampleFigures}
        onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
      >
        <RhythmBarView
          bar={bar}
          width={width}
          onPress={(span: FigureSpan) => onPlay(writtenIdOf(span))}
        />
      </View>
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
  exampleBar: {
    flexDirection: 'row',
  },
  exampleFigures: {
    flex: 1,
  },
  signature: {
    width: TIME_SIGNATURE_WIDTH,
    height: BAR_HEIGHT,
  },
  exampleLabel: {
    ...typography.sectionLabel,
    flexShrink: 0,
  },
});
