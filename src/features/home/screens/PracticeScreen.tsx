import { useEffect, useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import Animated, { FadeIn } from 'react-native-reanimated';

import { parsePositions } from '@/domain/review';
import {
  hasPractice,
  moduleById,
  ModuleId,
  practiceIntro,
  PracticeSet,
  practiceSetOf,
} from '@/domain/lessons';
import { AnswerFeedbackSheet, BottomActionBar, Header } from '@/shared/design-system';
import { useScreenRouter } from '@/shared/navigation';
import { correctionActions, RoundFrame } from '@/shared/round';
import { motion, spacing, typography, useTheme } from '@/shared/theme';

import { LessonExerciseView } from '../components/practice/LessonExerciseView';
import { RichText } from '../components/theory/RichText';
import { useClipPlayer } from '../hooks/useClipPlayer';
import { useCountedPlayer } from '../hooks/useCountedPlayer';
import { useFinishPractice } from '../hooks/useFinishPractice';
import { PracticeAttempt, usePracticeSession } from '../hooks/usePracticeSession';
import { feedbackTitle } from '../labels';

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

interface PracticeRoundProps {
  moduleId: ModuleId;
  moduleNumber: number;
  /** La lección, o `null` si la práctica del módulo es una sola. */
  set: PracticeSet | null;
  review: PracticeAttempt | null;
}

function PracticeRound({ moduleId, moduleNumber, set, review }: PracticeRoundProps) {
  const { colors } = useTheme();
  const router = useScreenRouter();
  // La semilla se fija al abrir la práctica: el intento no cambia al repintar.
  const [seed] = useState(() => Date.now() >>> 0);
  // Lo que se lee antes del primer ejercicio (si el módulo lo trae).
  const intro = review === null ? practiceIntro(moduleId, set?.id) : null;
  const [introRead, setIntroRead] = useState(intro === null);

  const session = usePracticeSession(moduleId, seed, set?.id, review, introRead);
  const player = useCountedPlayer(useClipPlayer(), session.registerListen);

  const [actionBarHeight, setActionBarHeight] = useState(0);

  const revealed = session.phase === 'revealed';
  const answering = session.phase === 'answering';

  // Pasar de ejercicio o reintentarlo corta lo que estuviera sonando.
  const { stop } = player;
  useEffect(() => stop, [session.index, session.attempt, stop]);

  const planned = session.exercises.length;
  useFinishPractice({
    moduleId,
    set,
    review,
    seed,
    planned,
    outcome: session.outcome,
    log: session.log,
  });

  return (
    <RoundFrame
      title={`Módulo ${moduleNumber} · ${review === null ? (set?.name ?? 'Práctica') : 'Repaso'}`}
      completed={session.completed}
      total={planned}
      leaveTitle="¿Salir de la práctica?"
      leaveMessage="Perderás las respuestas de este intento y tendrás que empezar de nuevo."
      onLeave={() => router.back()}
    >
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
        secondary={correctionActions(session)}
        disabled={introRead && answering && session.answer === null}
        transparent={revealed}
        onPress={
          !introRead ? () => setIntroRead(true) : answering ? session.confirm : session.advance
        }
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
