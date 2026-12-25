import { useCallback, useEffect, useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import Animated, { FadeIn } from 'react-native-reanimated';

import {
  hasPractice,
  isPracticePassed,
  moduleById,
  ModuleId,
  practiceIntro,
  practiceLength,
  PracticeSet,
  practiceSetOf,
  progressOf,
} from '@/domain/lessons';
import {
  AnswerFeedbackSheet,
  BottomActionBar,
  ConfirmDialog,
  ExerciseProgressBar,
  Header,
  SecondaryAction,
} from '@/shared/design-system';
import { recordActivity, useStopwatch } from '@/shared/experience';
import { useHardwareBack, useScreenRouter } from '@/shared/navigation';
import { motion, spacing, typography, useTheme } from '@/shared/theme';

import { LessonExerciseView } from '../components/practice/LessonExerciseView';
import { RichText } from '../components/theory/RichText';
import { useClipPlayer } from '../hooks/useClipPlayer';
import { PracticeReview, usePracticeSession } from '../hooks/usePracticeSession';
import { feedbackTitle } from '../labels';
import { useLessonProgressStore } from '@/shared/lesson-progress';

/** "3,7,9" → [3, 7, 9]; vacío o ausente → []. */
function parsePositions(raw: string | undefined): number[] {
  return (raw ?? '')
    .split(',')
    .map(Number)
    .filter((n) => Number.isInteger(n) && n > 0);
}

/**
 * La práctica de un módulo, o una de sus lecciones (`set`): ejercicios seguidos,
 * con corrección inmediata. Un fallo se puede reintentar ahí mismo, las veces
 * que haga falta, o dejar atrás con "Continuar" (o "Saltar", a mitad de un
 * reintento). Al terminar se registra el intento y se REEMPLAZA esta pantalla
 * por el resultado, para no volver a ejercicios ya respondidos.
 *
 * Con `review` ("Repasar fallos") son solo esas posiciones, con otras preguntas.
 * `score` son los aciertos a la primera del intento, `pending` lo que quedó sin
 * resolver y `from` la semilla de la que salió.
 */
export function PracticeScreen() {
  const router = useScreenRouter();
  const params = useLocalSearchParams<{
    module?: string;
    set?: string;
    review?: string;
    pending?: string;
    score?: string;
    from?: string;
  }>();
  const module = moduleById(params.module);
  const review = useMemo(() => {
    const positions = parsePositions(params.review);
    return positions.length === 0
      ? null
      : {
          positions,
          from: Number(params.from) || 0,
          pending: parsePositions(params.pending),
          score: Math.max(0, Number(params.score) || 0),
        };
  }, [params.review, params.from, params.pending, params.score]);

  // Enlace viejo o a un módulo que aún solo tiene teoría: solo queda volver.
  if (module === undefined || !hasPractice(module.id)) {
    return <Header title="Práctica" onBack={() => router.back()} />;
  }
  return (
    <PracticeRound
      moduleId={module.id}
      moduleNumber={module.number}
      set={practiceSetOf(module.id, params.set)}
      review={review}
    />
  );
}

/** El intento cuyos fallos se repasan. */
interface ReviewedAttempt extends PracticeReview {
  /** Aciertos a la primera. */
  readonly score: number;
  /** Fallos que quedaron sin corregir. */
  readonly pending: readonly number[];
}

interface PracticeRoundProps {
  moduleId: ModuleId;
  moduleNumber: number;
  /** La lección, o `null` si la práctica del módulo es una sola. */
  set: PracticeSet | null;
  review: ReviewedAttempt | null;
}

function PracticeRound({ moduleId, moduleNumber, set, review }: PracticeRoundProps) {
  const { colors } = useTheme();
  const router = useScreenRouter();
  // La semilla se fija al abrir la práctica: el intento no cambia al repintar.
  const [seed] = useState(() => Date.now() >>> 0);
  const session = usePracticeSession(moduleId, seed, set?.id, review);
  const player = useClipPlayer();

  // Lo que se lee antes del primer ejercicio (si el módulo lo trae).
  const intro = review === null ? practiceIntro(moduleId, set?.id) : null;
  const [introRead, setIntroRead] = useState(intro === null);

  const [leaving, setLeaving] = useState(false);
  const [actionBarHeight, setActionBarHeight] = useState(0);

  const revealed = session.phase === 'revealed';
  const answering = session.phase === 'answering';

  // Pasar de ejercicio o reintentarlo corta lo que estuviera sonando.
  const { stop } = player;
  useEffect(() => stop, [session.index, session.attempt, stop]);

  const elapsed = useStopwatch();
  const { outcome } = session;
  const planned = session.exercises.length;
  useEffect(() => {
    if (outcome === null) return;
    const total = practiceLength(moduleId, set?.id);
    const { correct, failed, corrected } = outcome;
    const unsolved = failed.filter((position) => !corrected.includes(position));
    // En un repaso solo se recupera lo que seguía sin resolver, y volver a
    // fallar algo ya corregido no lo quita.
    const pending =
      review === null
        ? unsolved
        : review.pending.filter(
            (position) => !review.positions.includes(position) || unsolved.includes(position),
          );
    const gained = review === null ? 0 : review.pending.length - pending.length;
    const score = review === null ? correct : review.score;
    const solved = total - pending.length;
    const passed = isPracticePassed(solved, total);

    const store = useLessonProgressStore.getState();
    const isDone = () =>
      progressOf(useLessonProgressStore.getState().modules, moduleId).practiceCompleted;
    const before = isDone();
    if (set !== null) store.recordSet(moduleId, set.id, { passed, review: review !== null });
    else if (review === null) store.recordPractice(moduleId, score, solved);
    else store.recordReview(moduleId, solved);

    const activity = recordActivity(
      { type: 'practice', module: moduleId, set: set?.id ?? null },
      {
        total: planned,
        correct,
        close: 0,
        corrected: corrected.length,
        durationMs: elapsed(),
        ...(review === null ? {} : { retry: { passed, recovered: gained } }),
      },
    );
    router.replace({
      pathname: '/lesson/result',
      params: {
        module: moduleId,
        ...(set === null ? {} : { set: set.id }),
        score: String(score),
        failed: failed.join(','),
        pending: pending.join(','),
        from: String(review?.from ?? seed),
        activity,
        ...(gained > 0 ? { gained: String(gained) } : {}),
        // Con esto se completaron todos los ejercicios del módulo.
        ...(!before && isDone() ? { completed: '1' } : {}),
      },
    });
  }, [outcome, review, set, moduleId, router, planned, elapsed, seed]);

  const askToLeave = useCallback(() => setLeaving(true), []);
  useHardwareBack(
    useCallback(() => {
      askToLeave();
      return true;
    }, [askToLeave]),
  );

  // Corregir es opcional: tras el fallo, "Continuar" sigue sin reintentar, y a
  // mitad de un reintento "Saltar" hace lo mismo.
  const correctionActions: SecondaryAction[] = [];
  if (session.isCorrect === false) {
    correctionActions.push({ label: 'Reintentar', tone: 'brand', onPress: session.retry });
  } else if (answering && session.attempt > 0) {
    correctionActions.push({ label: 'Saltar', onPress: session.advance });
  }

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <Header
        title={`Módulo ${moduleNumber} · ${review === null ? (set?.name ?? 'Práctica') : 'Repaso'}`}
        onBack={askToLeave}
      />

      <View style={styles.progress}>
        <ExerciseProgressBar completed={session.completed} total={planned} />
      </View>

      {introRead ? (
        <ScrollView key="exercise" contentContainerStyle={styles.content} style={styles.scroll}>
          {session.exercise !== null && (
            <Animated.View
              // Reintentar también remonta: el ejercicio vuelve a empezar vacío.
              key={`${session.index}-${session.attempt}`}
              entering={FadeIn.duration(motion.enter)}
              style={styles.exercise}
            >
              <LessonExerciseView
                exercise={session.exercise}
                revealed={revealed}
                player={player}
                onAnswer={session.setAnswer}
              />
            </Animated.View>
          )}
          {!player.ready && (
            <Text style={[styles.hint, { color: colors.textSecondary }]}>Cargando sonidos…</Text>
          )}
        </ScrollView>
      ) : (
        <ScrollView key="notice" contentContainerStyle={styles.content} style={styles.scroll}>
          <View style={styles.exercise}>
            <RichText segments={intro ?? []} strong centered />
          </View>
        </ScrollView>
      )}

      {/* La hoja y la barra de abajo son las MISMAS durante todo el intento,
          avisos incluidos: si cada aviso trajera las suyas, se desmontarían y
          la hoja desaparecería de golpe en vez de bajar. */}
      {session.exercise !== null && (
        <AnswerFeedbackSheet
          visible={revealed}
          result={session.isCorrect === true ? 'correct' : 'wrong'}
          title={feedbackTitle(session.isCorrect ?? false)}
          detail={session.exercise.explanation}
          bottomInset={actionBarHeight}
        />
      )}

      <BottomActionBar
        label={introRead && answering ? 'Comprobar' : 'Continuar'}
        secondary={correctionActions}
        disabled={introRead && answering && session.answer === null}
        transparent={revealed}
        onPress={
          !introRead ? () => setIntroRead(true) : answering ? session.confirm : session.advance
        }
        onHeight={setActionBarHeight}
      />

      <ConfirmDialog
        visible={leaving}
        title="¿Salir de la práctica?"
        message="Perderás las respuestas de este intento y tendrás que empezar de nuevo."
        confirmLabel="Salir"
        cancelLabel="Seguir"
        onConfirm={() => router.back()}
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
