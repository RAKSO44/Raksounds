import { useCallback, useEffect, useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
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
} from '@/shared/design-system';
import { recordActivity, useStopwatch } from '@/shared/experience';
import { useHardwareBack } from '@/shared/navigation';
import { motion, spacing, typography, useTheme } from '@/shared/theme';

import { LessonExerciseView } from '../components/practice/LessonExerciseView';
import { RichText } from '../components/theory/RichText';
import { useClipPlayer } from '../hooks/useClipPlayer';
import { usePracticeSession } from '../hooks/usePracticeSession';
import { feedbackTitle } from '../labels';
import { useLessonProgressStore } from '@/shared/lesson-progress';

/** Lo que se lee antes de repetir los fallos de una lección. */
const REVIEW_NOTICE = ['Repasemos lo que falló. ¡Esta vez saldrá!'];

/** "3,7,9" → [3, 7, 9]; vacío o ausente → `null` (el intento entero). */
function parsePositions(raw: string | undefined): number[] | null {
  const positions = (raw ?? '')
    .split(',')
    .map(Number)
    .filter((n) => Number.isInteger(n) && n > 0);
  return positions.length > 0 ? positions : null;
}

/**
 * La práctica de un módulo: 15 ejercicios seguidos, con corrección inmediata.
 * Al responder el último se registra el intento y se REEMPLAZA esta pantalla
 * por el resultado, para no volver a ejercicios ya respondidos.
 *
 * Con `retry` ("Reintentar fallos") son solo esas posiciones, regeneradas; lo
 * que se acierte se suma a los `base` aciertos que ya tenía el intento.
 *
 * Con `set` es una lección de un módulo que se divide en varias: los fallos
 * vuelven al final, tras un aviso, hasta acertarlos.
 */
export function PracticeScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{
    module?: string;
    set?: string;
    retry?: string;
    base?: string;
  }>();
  const module = moduleById(params.module);
  const retry = useMemo(() => parsePositions(params.retry), [params.retry]);

  // Enlace viejo o a un módulo que aún solo tiene teoría: solo queda volver.
  if (module === undefined || !hasPractice(module.id)) {
    return <Header title="Práctica" onBack={() => router.back()} />;
  }
  return (
    <PracticeRound
      moduleId={module.id}
      moduleNumber={module.number}
      set={practiceSetOf(module.id, params.set)}
      retry={retry}
      base={retry === null ? 0 : Math.max(0, Number(params.base) || 0)}
    />
  );
}

interface PracticeRoundProps {
  moduleId: ModuleId;
  moduleNumber: number;
  /** La lección, o `null` si la práctica del módulo es una sola. */
  set: PracticeSet | null;
  retry: readonly number[] | null;
  base: number;
}

function PracticeRound({ moduleId, moduleNumber, set, retry, base }: PracticeRoundProps) {
  const { colors } = useTheme();
  const router = useRouter();
  // La semilla se fija al abrir la práctica: el intento no cambia al repintar.
  const [seed] = useState(() => Date.now() >>> 0);
  const session = usePracticeSession(moduleId, seed, retry, set?.id);
  const player = useClipPlayer();
  const recordPractice = useLessonProgressStore((state) => state.recordPractice);
  const recordRetry = useLessonProgressStore((state) => state.recordRetry);
  const recordSet = useLessonProgressStore((state) => state.recordSet);

  // Lo que se lee antes del primer ejercicio (si el módulo lo trae).
  const intro = practiceIntro(moduleId, set?.id);
  const [introRead, setIntroRead] = useState(intro === null);

  // El aviso que separa la lección de la repetición de lo que falló.
  const [reviewRead, setReviewRead] = useState(false);
  const notice = !introRead
    ? { segments: intro ?? [], dismiss: () => setIntroRead(true) }
    : session.reviewing && !reviewRead
      ? { segments: REVIEW_NOTICE, dismiss: () => setReviewRead(true) }
      : null;

  const [leaving, setLeaving] = useState(false);
  const [actionBarHeight, setActionBarHeight] = useState(0);

  const revealed = session.phase === 'revealed';
  const answering = session.phase === 'answering';

  // Pasar de ejercicio corta lo que estuviera sonando del anterior.
  const { stop } = player;
  useEffect(() => stop, [session.index, stop]);

  const elapsed = useStopwatch();
  const { finalScore, failed, recovered, total: planned } = session;
  useEffect(() => {
    if (finalScore === null) return;
    if (set !== null) {
      const isDone = () =>
        progressOf(useLessonProgressStore.getState().modules, moduleId).practiceCompleted;
      const before = isDone();
      const activity = recordActivity(
        { type: 'practice', module: moduleId, set: set.id },
        {
          total: planned,
          correct: finalScore,
          close: 0,
          corrected: recovered,
          durationMs: elapsed(),
        },
      );
      recordSet(moduleId, set.id);
      router.replace({
        pathname: '/lesson/result',
        params: {
          module: moduleId,
          set: set.id,
          score: String(finalScore),
          activity,
          // Con esta lección se completaron todos los ejercicios del módulo.
          ...(!before && isDone() ? { completed: '1' } : {}),
        },
      });
      return;
    }
    const total = base + finalScore;
    if (retry === null) recordPractice(moduleId, total);
    else recordRetry(moduleId, total);
    const activity = recordActivity(
      { type: 'practice', module: moduleId, set: null },
      {
        total: planned,
        correct: finalScore,
        close: 0,
        corrected: 0,
        durationMs: elapsed(),
        ...(retry === null
          ? {}
          : { retry: { passed: isPracticePassed(total, practiceLength(moduleId)) } }),
      },
    );
    router.replace({
      pathname: '/lesson/result',
      params: {
        module: moduleId,
        score: String(total),
        failed: failed.join(','),
        activity,
        ...(retry === null ? {} : { gained: String(finalScore) }),
      },
    });
  }, [
    finalScore,
    failed,
    base,
    retry,
    set,
    recordPractice,
    recordRetry,
    recordSet,
    moduleId,
    router,
    planned,
    recovered,
    elapsed,
  ]);

  const askToLeave = useCallback(() => setLeaving(true), []);
  useHardwareBack(
    useCallback(() => {
      askToLeave();
      return true;
    }, [askToLeave]),
  );

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <Header title={`Módulo ${moduleNumber} · ${set?.name ?? 'Práctica'}`} onBack={askToLeave} />

      <View style={styles.progress}>
        <ExerciseProgressBar
          // En una lección avanza con cada acierto: un fallo no la mueve, y se
          // termina de llenar al recuperarlo.
          completed={set === null ? session.index : session.settled}
          total={set === null ? Math.max(1, session.exercises.length - 1) : session.total}
        />
      </View>

      {notice === null ? (
        <ScrollView key="exercise" contentContainerStyle={styles.content} style={styles.scroll}>
          {session.exercise !== null && (
            <Animated.View
              key={session.index}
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
            <RichText segments={notice.segments} strong centered />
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
        label={notice === null && answering ? 'Comprobar' : 'Continuar'}
        disabled={notice === null && answering && session.answer === null}
        transparent={revealed}
        onPress={notice !== null ? notice.dismiss : answering ? session.confirm : session.advance}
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
