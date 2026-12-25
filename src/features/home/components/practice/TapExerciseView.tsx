import { useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import {
  judgeTapsOnPulse,
  patternSlots,
  patternSounds,
  TapExercise,
  TapJudgement,
} from '@/domain/lessons';
import { isTiedId, writtenFigure } from '@/domain/rhythm';
import { PushButton } from '@/shared/design-system';
import { controls, spacing, typography, useTheme } from '@/shared/theme';

import { useMetronomes } from '../../hooks/useMetronomes';
import { BeatMarks } from '../BeatMarks';
import { BarCounter } from './BarCounter';
import { Metronome } from '../Metronome';
import { PatternCounter } from './PatternCounter';
import { ExerciseViewProps } from './types';

/** El único metrónomo del ejercicio. */
const PULSE = 'pulse';

/**
 * Tocar con el pulso. El metrónomo arranca solo y NO se apaga mientras dure
 * el ejercicio: se empieza a tocar cuando se quiere y cuenta desde el primer
 * toque. Cada toque pinta su rayita; con el último, TAP se bloquea, se
 * califica (golpes seguidos, `judgeTapsOnPulse`) y "Comprobar" se habilita.
 * Al corregir, cada una toma el color de cómo cayó su toque.
 *
 * Con `accents` (Módulo 4) el pulso va por compases y solo se tocan algunos
 * golpes: los que se califican son esos, como un pulso más lento. Con
 * `pattern` (Módulos 5 y 6) se toca un compás escrito: se calla en sus silencios
 * y lo que se prolonga no se vuelve a tocar.
 */
export function TapExerciseView({ exercise, revealed, onAnswer }: ExerciseViewProps<TapExercise>) {
  const { colors } = useTheme();
  const metronomes = useMetronomes();
  const [count, setCount] = useState(0);
  const [judgement, setJudgement] = useState<TapJudgement | null>(null);
  // Los instantes van en una ref: dos toques en el mismo fotograma no deben
  // leer una lista vieja.
  const taps = useRef<number[]>([]);

  const { accents, pattern } = exercise;
  const every = accents?.every ?? 1;
  const meter = accents?.meter ?? pattern?.meter;
  // Con corcheas se toca también a mitad de pulso.
  const slots = pattern === undefined ? 1 : patternSlots(pattern);

  const { ready, start } = metronomes;
  useEffect(() => {
    if (ready) start(PULSE, exercise.bpm, meter);
  }, [ready, start, exercise.bpm, meter]);

  const startMs = metronomes.startMs;
  const done = count >= exercise.taps;

  const tap = () => {
    const now = performance.now();
    if (startMs === null || taps.current.length >= exercise.taps) return;
    taps.current = [...taps.current, now];
    setCount(taps.current.length);
    if (taps.current.length < exercise.taps) return;
    const result = judgeTapsOnPulse(
      startMs,
      (exercise.bpm * slots) / every,
      taps.current,
      pattern && patternSounds(pattern),
      { everyNote: slots > 1 },
    );
    setJudgement(result);
    onAnswer({ kind: 'tap', passed: result.passed });
  };

  const status =
    revealed && judgement !== null
      ? `Acertaste ${judgement.hits} de ${exercise.taps} toques.`
      : count === 0
        ? `Empieza cuando quieras: toca ${exercise.taps} veces, ${tapWhen(exercise)}.`
        : ' ';

  return (
    <View style={styles.container}>
      <Text style={[styles.prompt, { color: colors.textPrimary }]}>{exercise.prompt}</Text>

      <View style={styles.center}>
        <Metronome
          running={metronomes.active !== null}
          bpm={exercise.bpm}
          beat={metronomes.beat}
          plate={String(exercise.bpm)}
          weightBpm={exercise.bpm}
          accessibilityLabel={`Metrónomo a ${exercise.bpm} BPM`}
        />
      </View>

      {accents !== undefined && accents.showCount && (
        <BarCounter
          meter={accents.meter}
          every={every}
          heard={metronomes.beat.count}
          showTimeSignature={accents.showSignature}
        />
      )}

      {pattern !== undefined && <PatternCounter pattern={pattern} heard={metronomes.beat.count} />}

      <BeatMarks
        count={exercise.taps}
        filled={count}
        grades={revealed ? judgement?.beats.map((beat) => beat.grade) : null}
      />

      <Text style={[styles.status, { color: colors.textSecondary }]}>{status}</Text>

      <PushButton
        variant="solid"
        tone="secondary"
        label="TAP"
        icon="gesture-tap"
        iconPlacement="start"
        labelStyle={styles.tapLabel}
        minWidth={controls.tapButtonMinWidth}
        // El botón se ajusta a su contenido (alignSelf propio): se centra él.
        style={styles.tap}
        disabled={done || startMs === null}
        accessibilityLabel="Tocar con el pulso"
        // Al TOCAR, no al soltar: soltar llega decenas de ms tarde.
        onPressIn={tap}
      />
    </View>
  );
}

/** Con qué golpes se toca. */
function tapWhen({ accents, pattern }: TapExercise): string {
  if (pattern !== undefined) {
    // Con algo que se prolonga, no toda nota escrita se toca.
    const plain = pattern.written.every((id) => writtenFigure(id) === 'quarter' && !isTiedId(id));
    return plain ? 'una con cada negra' : 'una donde empieza cada sonido';
  }
  if (accents === undefined) return 'una con cada golpe';
  return accents.every === accents.meter.beats
    ? 'una con cada pulso fuerte'
    : `en el 1 y en el ${accents.every + 1}`;
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.lg,
  },
  prompt: {
    ...typography.question,
    textAlign: 'center',
  },
  center: {
    alignItems: 'center',
  },
  tap: {
    alignSelf: 'center',
  },
  tapLabel: {
    ...typography.title,
    transform: [{ translateY: controls.capsLabelDrop }],
  },
  status: {
    ...typography.subtitle,
    textAlign: 'center',
  },
});
