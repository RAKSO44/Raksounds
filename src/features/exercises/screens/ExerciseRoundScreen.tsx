import { useCallback, useEffect, useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import Animated, { FadeIn } from 'react-native-reanimated';

import {
  EXERCISE_KINDS,
  EXERCISE_LEVELS,
  levelByNumber,
  parseExerciseKind,
} from '@/domain/ear-training';
import { parseRoundReview } from '@/domain/review';
import { AnswerFeedbackSheet, BottomActionBar } from '@/shared/design-system';
import { recordActivity } from '@/shared/experience';
import { useScreenRouter } from '@/shared/navigation';
import { correctionActions, RoundFrame } from '@/shared/round';
import { motion, spacing, typography, useTheme } from '@/shared/theme';

import { feedbackDetailLabel, feedbackTitleLabel, LEAVE_ROUND, MODE_LABELS } from '../labels';
import { encodeRoundSummary } from '../summaryParams';
import { ExerciseView } from '../components';
import { useExerciseRound } from '../hooks/useExerciseRound';
import { useNotePlayer } from '../hooks/useNotePlayer';

/**
 * Una ronda completa: diez ejercicios. El resultado vive en su propia pantalla,
 * a la que se salta al responder el último.
 *
 * La pantalla solo compone. Qué se pregunta lo decide el dominio (el generador
 * de la ronda) y en qué punto está la ronda lo decide `useExerciseRound`; aquí
 * únicamente se elige qué ejercicio pintar y qué dice el botón de abajo.
 */
export function ExerciseRoundScreen() {
  const { colors } = useTheme();
  const router = useScreenRouter();
  const params = useLocalSearchParams<{
    mode?: string;
    level?: string;
    review?: string;
    from?: string;
  }>();

  // Parámetros inválidos (enlace viejo o escrito a mano) caen en la ronda más
  // sencilla en vez de dejar la pantalla en blanco.
  const kind = parseExerciseKind(params.mode) ?? EXERCISE_KINDS[0];
  const level = levelByNumber(Number(params.level)) ?? EXERCISE_LEVELS[0];

  // "Repasar fallos": los mismos ejercicios que se fallaron en esa ronda.
  const review = useMemo(
    () => parseRoundReview(params.review, params.from),
    [params.review, params.from],
  );
  const [seed] = useState(() => Date.now() >>> 0);

  const round = useExerciseRound({ kind, level, seed, review });
  const notePlayer = useNotePlayer();

  const [actionBarHeight, setActionBarHeight] = useState(0);

  const revealed = round.phase === 'revealed';
  const answering = round.phase === 'answering';

  // Cada nota que suena se le cuenta al ejercicio en curso; el hook decide si
  // es la primera vez (normal) o una repetición, que es lo que mide el resumen.
  const registerListen = round.registerListen;
  const player = useMemo(
    () => ({
      ...notePlayer,
      press: (key: string, midi: number) => {
        // Solo cuenta si de verdad va a sonar: con las muestras aún cargando
        // el motor descarta la pulsación, y contarla inflaría el resumen.
        if (notePlayer.ready) registerListen(key);
        notePlayer.press(key, midi);
      },
    }),
    [notePlayer, registerListen],
  );

  // Terminada la ronda, el resultado es otra pantalla: se REEMPLAZA la ronda
  // para que no se pueda volver a unos ejercicios ya respondidos.
  useEffect(() => {
    if (round.summary === null) return;
    const { id, durationMs } = round.log.finish();
    const activity = recordActivity(
      { type: 'round', exercise: kind, level: level.number, scope: 'all' },
      {
        total: round.summary.total,
        correct: round.summary.correctCount,
        close: 0,
        corrected: round.summary.correctedCount,
        durationMs,
        ...(review === null ? {} : { retry: { passed: false } }),
      },
      id,
    );
    router.replace({
      pathname: '/exercise/summary',
      params: {
        mode: kind,
        level: String(level.number),
        summary: encodeRoundSummary(round.summary),
        activity,
        failed: round.failed.join(','),
        from: String(review?.from ?? seed),
        ...(review === null ? {} : { reviewed: '1' }),
      },
    });
  }, [round.summary, round.failed, round.log, router, kind, level, review, seed]);

  // Salir de la ronda vuelve al menú de Ejercicios, no a la elección de nivel:
  // lo que se abandona es la ronda entera.
  const leave = useCallback(() => router.dismissAll(), [router]);
  // El botón de abajo es siempre el mismo; lo único que cambia con la fase es
  // qué significa pulsarlo: corregir o pasar al siguiente.
  const advance = answering ? round.confirm : round.advance;

  return (
    <RoundFrame
      title={review === null ? MODE_LABELS[kind] : 'Repaso de fallos'}
      completed={round.completed}
      total={round.total}
      leaveTitle={LEAVE_ROUND.title}
      leaveMessage={LEAVE_ROUND.message}
      onLeave={leave}
    >
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        // El ejercicio se reparte el alto disponible en vez de amontonarse
        // arriba: la pregunta queda centrada y las opciones caen bajo ella.
        style={styles.scroll}
      >
        {round.exercise !== null && (
          <Animated.View
            // Remontar por ejercicio hace que cada pregunta entre con un
            // fundido corto en vez de cambiar de golpe bajo el dedo.
            // Reintentar también remonta: el ejercicio vuelve a empezar.
            key={`${round.index}-${round.attempt}`}
            entering={FadeIn.duration(motion.enter)}
            style={styles.exercise}
          >
            <ExerciseView
              exercise={round.exercise}
              selected={round.selected}
              revealed={revealed}
              player={player}
              onSelect={round.select}
            />
          </Animated.View>
        )}

        {!player.ready && (
          <Text style={[styles.hint, { color: colors.textSecondary }]}>Cargando sonidos…</Text>
        )}
      </ScrollView>

      {/* La hoja se queda montada toda la ronda: si se desmontara al pasar de
          ejercicio desaparecería de golpe en vez de bajar deslizándose. Lo que
          muestra lo congela ella misma mientras baja. */}
      {round.exercise !== null && (
        <AnswerFeedbackSheet
          visible={revealed}
          result={round.isCorrect === true ? 'correct' : 'wrong'}
          title={feedbackTitleLabel(round.isCorrect ?? false)}
          detail={feedbackDetailLabel({
            kind: round.exercise.kind,
            correct: round.isCorrect ?? false,
            answer: round.exercise.answer,
            chosen: round.selected ?? round.exercise.answer,
          })}
          bottomInset={actionBarHeight}
        />
      )}

      <BottomActionBar
        label={answering ? 'Confirmar' : 'Continuar'}
        secondary={correctionActions(round)}
        disabled={answering && round.selected === null}
        transparent={revealed}
        onPress={advance}
        onHeight={setActionBarHeight}
      />
    </RoundFrame>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    padding: spacing.md,
    paddingTop: spacing.lg,
    paddingBottom: spacing.xl,
    gap: spacing.md,
  },
  exercise: {
    flex: 1,
    justifyContent: 'center',
  },
  hint: {
    ...typography.caption,
    textAlign: 'center',
  },
});
