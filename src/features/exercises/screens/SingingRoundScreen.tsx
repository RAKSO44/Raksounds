import { useCallback, useEffect, useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import Animated, { Easing, FadeIn, FadeOut, LinearTransition } from 'react-native-reanimated';

import { Recording } from '@/domain/audio';
import { hasScopeChoice, levelByNumber, parseLevelScope } from '@/domain/ear-training';
import { parseRoundReview } from '@/domain/review';
import { chordLevelByNumber, isSingingHit, parseSingingKind } from '@/domain/singing';
import {
  BottomActionBar,
  ConfirmDialog,
  ExerciseProgressBar,
  Header,
  MicButton,
  SecondaryAction,
} from '@/shared/design-system';
import { recordActivity, useStopwatch } from '@/shared/experience';
import { useHardwareBack, useScreenRouter } from '@/shared/navigation';
import { motion, spacing, typography, useTheme } from '@/shared/theme';

import { micHintLabel, SINGING_LABELS } from '../labels';
import { encodeSingingSummary } from '../summaryParams';
import { MicPermissionDialog, SingingExerciseView, SingingFeedback } from '../components';
import { useLiveTuning } from '../hooks/useLiveTuning';
import { useNotePlayer } from '../hooks/useNotePlayer';
import { useSingingRound } from '../hooks/useSingingRound';
import { useSingingTake } from '../hooks/useSingingTake';
import { useVoicePlayback } from '../hooks/useVoicePlayback';

/**
 * Una ronda de entonación: diez ejercicios en los que se escucha una referencia
 * y se CANTA la respuesta.
 *
 * El flujo es el de los ejercicios de hablar de Duolingo: se toca el micrófono,
 * se canta, y al callar la toma se califica sola y sube la hoja de corrección.
 * No hay "Confirmar": el botón de abajo solo se habilita para continuar.
 *
 * Con la corrección se puede volver a oír lo cantado y, si no se afinó,
 * reintentarlo ahí mismo con la barra siguiendo la voz en vivo.
 */
export function SingingRoundScreen() {
  const { colors } = useTheme();
  const router = useScreenRouter();
  const params = useLocalSearchParams<{
    kind?: string;
    level?: string;
    scope?: string;
    review?: string;
    from?: string;
  }>();

  const kind = parseSingingKind(params.kind) ?? 'singInterval';
  const levelNumber = Number(params.level);
  const scope = parseLevelScope(params.scope);
  // "Repasar fallos": los mismos ejercicios que se fallaron en esa ronda.
  const review = useMemo(
    () => parseRoundReview(params.review, params.from),
    [params.review, params.from],
  );
  const [seed] = useState(() => Date.now() >>> 0);
  const round = useSingingRound({ kind, levelNumber, scope, seed, review });
  const elapsed = useStopwatch();
  const notePlayer = useNotePlayer();
  const voice = useVoicePlayback();
  const tuning = useLiveTuning(round.markCorrected);

  // La última toma, para volver a oírla. Se descarta al pasar de ejercicio.
  const [recording, setRecording] = useState<Recording | null>(null);
  const submit = round.submit;
  const take = useSingingTake(
    useCallback(
      (sungMidi: number, sung: Recording | null) => {
        setRecording(sung);
        submit(sungMidi);
      },
      [submit],
    ),
  );

  const [leaving, setLeaving] = useState(false);
  const [actionBarHeight, setActionBarHeight] = useState(0);
  const [sheetHeight, setSheetHeight] = useState(0);

  const revealed = round.phase === 'revealed';
  // Con el micrófono abierto nada debe sonar: se colaría como si fuera la voz.
  const retrying = tuning.status === 'starting' || tuning.status === 'listening';

  // Cada pulsación cuenta para "repeticiones"; solo si de verdad va a sonar.
  const registerListen = round.registerListen;
  const player = useMemo(
    () => ({
      ...notePlayer,
      ready: notePlayer.ready && !retrying,
      press: (key: string, midi: number) => {
        if (notePlayer.ready) registerListen(key);
        notePlayer.press(key, midi);
      },
      pressChord: (key: string, midis: readonly number[]) => {
        if (notePlayer.ready) registerListen(key);
        notePlayer.pressChord(key, midis);
      },
    }),
    [notePlayer, registerListen, retrying],
  );

  const startTake = useCallback(() => {
    // El piano que siga sonando se colaría en la toma como si fuera la voz.
    notePlayer.silence();
    take.start();
  }, [notePlayer, take]);

  useEffect(() => {
    if (round.summary === null) return;
    // Un nivel que no existe se practicó como el 1 (ver `createSingingRound`), y
    // "solo este nivel" no significa nada donde no hay niveles anteriores.
    const intervals = kind === 'singInterval' ? levelByNumber(levelNumber) : null;
    const level = intervals ?? (kind === 'singNote' ? chordLevelByNumber(levelNumber) : null);
    const activity = recordActivity(
      {
        type: 'round',
        exercise: kind,
        level: level?.number ?? 1,
        scope: intervals !== null && hasScopeChoice(intervals) ? scope : 'all',
      },
      {
        total: round.summary.total,
        correct: round.summary.correctCount,
        close: round.summary.closeCount,
        corrected: round.summary.correctedCount,
        durationMs: elapsed(),
        ...(review === null ? {} : { retry: { passed: false } }),
      },
    );
    router.replace({
      pathname: '/exercise/sing-summary',
      params: {
        kind,
        level: String(level?.number ?? 1),
        scope,
        summary: encodeSingingSummary(round.summary),
        activity,
        failed: round.failed.join(','),
        from: String(review?.from ?? seed),
        ...(review === null ? {} : { reviewed: '1' }),
      },
    });
  }, [round.summary, round.failed, router, kind, levelNumber, scope, elapsed, review, seed]);

  // Sin permiso: la primera vez el sistema ya mostró su propio diálogo al
  // tocar el micrófono. Si aun así no hay permiso (lo negó, o Android ya no
  // vuelve a preguntar), se ofrece ir a los ajustes de la app a activarlo.
  const clearProblem = take.clearProblem;
  const leave = useCallback(() => router.dismissAll(), [router]);
  const askToLeave = useCallback(() => setLeaving(true), []);
  useHardwareBack(
    useCallback(() => {
      askToLeave();
      return true;
    }, [askToLeave]),
  );

  const exercise = round.exercise;

  const retry = () => {
    if (exercise === null) return;
    notePlayer.silence();
    voice.stop();
    tuning.start(exercise.targetMidi);
  };
  const canRetry =
    revealed &&
    round.evaluation !== null &&
    !isSingingHit(round.evaluation.verdict) &&
    tuning.status !== 'done';
  // Volver a oírse va en la barra y no con las teclas: la hoja las tapa. Van en
  // morado: resalta sobre los cuatro colores de la hoja sin parecer un resultado
  // (verde, rojo, ámbar) ni competir con el azul de "Continuar".
  const correctionActions: SecondaryAction[] = [];
  if (revealed && recording !== null) {
    correctionActions.push({
      label: voice.playing ? 'Detener' : 'Oír mi voz',
      tone: 'brand',
      accessibilityLabel: voice.playing ? 'Detener mi voz' : 'Oír mi voz',
      disabled: retrying,
      onPress: () => voice.toggle(recording),
    });
  }
  if (canRetry) {
    correctionActions.push({
      label: retrying ? 'Detener' : 'Reintentar',
      tone: 'brand',
      onPress: retrying ? tuning.reset : retry,
    });
  }

  const advance = () => {
    voice.stop();
    tuning.reset();
    setRecording(null);
    round.advance();
  };

  // Con la hoja arriba, el contenido se centra en lo que queda visible encima
  // de ella (la hoja tapa desde abajo hasta la barra de acción, que ya está
  // fuera del ScrollView). Así el teclado de la corrección no queda debajo.
  const sheetOverlap = revealed ? Math.max(0, sheetHeight - actionBarHeight) : 0;

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <Header
        title={review === null ? SINGING_LABELS[kind] : 'Repaso de fallos'}
        onBack={askToLeave}
      />

      <View style={styles.progress}>
        <ExerciseProgressBar completed={round.completed} total={round.total} />
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.content,
          revealed && { paddingBottom: sheetOverlap + spacing.md },
        ]}
        showsVerticalScrollIndicator={false}
        style={styles.scroll}
      >
        {exercise !== null && (
          <Animated.View
            key={round.index}
            entering={FadeIn.duration(motion.enter)}
            layout={LinearTransition.duration(motion.sheet).easing(Easing.out(Easing.cubic))}
            style={styles.exercise}
          >
            <SingingExerciseView exercise={exercise} revealed={revealed} player={player} />
          </Animated.View>
        )}

        {!notePlayer.ready && (
          <Text style={[styles.hint, { color: colors.textSecondary }]}>Cargando sonidos…</Text>
        )}

        {/* Al corregir, la hoja tapa el micrófono: se desvanece mientras ella
            sube y deja su sitio al teclado de la corrección. */}
        {!revealed && (
          <Animated.View
            entering={FadeIn.duration(motion.enter)}
            exiting={FadeOut.duration(motion.exit)}
            style={styles.mic}
          >
            <MicButton
              state={take.status}
              level={take.level}
              onPress={take.status === 'listening' ? take.finish : startTake}
              accessibilityLabel={take.status === 'listening' ? 'Terminar de cantar' : 'Cantar'}
            />
            <Text style={[styles.hint, { color: colors.textSecondary }]}>
              {micHintLabel(take.status, take.problem)}
            </Text>
          </Animated.View>
        )}
      </ScrollView>

      {exercise !== null && (
        <SingingFeedback
          exercise={exercise}
          index={round.index}
          evaluation={revealed ? round.evaluation : null}
          tuning={tuning}
          bottomInset={actionBarHeight}
          onHeight={setSheetHeight}
        />
      )}

      <BottomActionBar
        label="Continuar"
        secondary={correctionActions}
        disabled={!revealed}
        transparent={revealed}
        onPress={advance}
        onHeight={setActionBarHeight}
      />

      <MicPermissionDialog visible={take.problem === 'denied'} onClose={clearProblem} />

      <ConfirmDialog
        visible={leaving}
        title="¿Salir de la ronda?"
        message="Perderás el progreso de estos ejercicios y tendrás que empezar de nuevo."
        confirmLabel="Salir"
        cancelLabel="Seguir"
        onConfirm={leave}
        onCancel={() => setLeaving(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  progress: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.md,
  },
  scroll: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    padding: spacing.md,
    paddingTop: spacing.lg,
    paddingBottom: spacing.xl,
    gap: spacing.lg,
  },
  exercise: {
    flex: 1,
    justifyContent: 'center',
  },
  mic: {
    alignItems: 'center',
    gap: spacing.md,
  },
  hint: {
    ...typography.caption,
    textAlign: 'center',
  },
});
