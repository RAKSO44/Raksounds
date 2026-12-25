import { useCallback, useEffect, useRef, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';

import {
  isPracticePassed,
  isSetCompleted,
  moduleById,
  practiceLength,
  practicePassScore,
  PracticeSet,
  practiceSetOf,
  progressOf,
} from '@/domain/lessons';
import {
  BottomActionBar,
  Header,
  ResultHero,
  ResultRow,
  ResultStat,
  ResultStats,
} from '@/shared/design-system';
import { useActivityXp } from '@/shared/experience';
import { useHardwareBack, useScreenRouter } from '@/shared/navigation';
import { controls, motion, spacing, useTheme } from '@/shared/theme';

import { useLessonSounds } from '../hooks/useLessonSounds';
import { useLessonProgressStore } from '@/shared/lesson-progress';

/**
 * Cuenta de `from` a `to` de uno en uno tras una pausa: el "+3" que sube el
 * resultado al volver de "Repasar fallos". Sin nada que sumar, se queda
 * quieto en `to`.
 */
function useCountUp(from: number, to: number): number {
  const [value, setValue] = useState(from);
  useEffect(() => {
    if (from >= to) return;
    let current = from;
    let ticker: ReturnType<typeof setInterval> | undefined;
    const start = setTimeout(() => {
      ticker = setInterval(() => {
        current += 1;
        setValue(current);
        if (current >= to) clearInterval(ticker);
      }, motion.scoreTick);
    }, motion.scoreGainDelay);
    return () => {
      clearTimeout(start);
      clearInterval(ticker);
    };
  }, [from, to]);
  return value;
}

/** Cuántas posiciones trae una lista "2,9,15". */
const countOf = (list: string | undefined) => (list ?? '').split(',').filter(Boolean).length;

/**
 * Resultado de un intento: los ejercicios resueltos (a la primera o corregidos)
 * y si con eso se completa la práctica o la lección (80 %: 12/15, 9/11…). No
 * aprobar no penaliza, y un completado anterior nunca se pierde.
 *
 * Si hubo fallos, "Repasar fallos" (neutro, sobre "Continuar") los repite todos,
 * corregidos o no, con otras preguntas. Al volver, el resultado suma lo que
 * faltaba ("+3", 12 → 15) y eso cuenta para completar.
 */
export function PracticeResultScreen() {
  const { colors } = useTheme();
  const router = useScreenRouter();
  const params = useLocalSearchParams<{
    module?: string;
    set?: string;
    completed?: string;
    score?: string;
    failed?: string;
    pending?: string;
    from?: string;
    gained?: string;
    activity?: string;
  }>();
  const awards = useActivityXp(params.activity);
  const module = moduleById(params.module);
  const set = module === undefined ? null : practiceSetOf(module.id, params.set);
  const total = module === undefined ? 0 : practiceLength(module.id, set?.id);
  const score = Math.max(0, Math.min(total, Number(params.score) || 0));
  const solved = Math.max(score, total - countOf(params.pending));
  const gained = Math.max(0, Math.min(solved, Number(params.gained) || 0));
  const failedCount = countOf(params.failed);
  // La mixta se puede repetir siempre: no se completa ni se deja a medias.
  const passed = set?.id === 'mixed' || isPracticePassed(solved, total);
  const shown = useCountUp(solved - gained, solved);
  const progress = useLessonProgressStore((state) =>
    module === undefined ? null : progressOf(state.modules, module.id),
  );

  const play = useLessonSounds();
  const played = useRef(false);
  useEffect(() => {
    if (played.current) return;
    played.current = true;
    play(passed ? 'cleared' : 'failed');
  }, [passed, play]);

  const finish = useCallback(() => router.back(), [router]);
  // Aquí "atrás" es lo mismo que "Continuar": vuelve a la ruta.
  useHardwareBack(
    useCallback(() => {
      finish();
      return true;
    }, [finish]),
  );

  const reviewFailed = () =>
    module !== undefined &&
    router.replace({
      pathname: '/lesson/practice',
      params: {
        module: module.id,
        ...(set === null ? {} : { set: set.id }),
        review: params.failed ?? '',
        pending: params.pending ?? '',
        score: String(score),
        from: params.from ?? '',
      },
    });

  const completesModule = passed && (set === null || params.completed === '1');
  const title = !passed
    ? 'Sigue practicando'
    : !completesModule
      ? setMessage(set)
      : progress?.theoryCompleted
        ? '¡Módulo completado!'
        : '¡Práctica completada!';
  // Repetir algo ya completado y que salga peor no lo quita: no hay nada que pedir.
  const alreadyDone =
    progress !== null &&
    (set === null ? progress.practiceCompleted : isSetCompleted(progress, set.id));
  const caption = !passed
    ? alreadyDone
      ? undefined
      : `Resuelve ${practicePassScore(total)} de ${total} para completar la ${set === null ? 'práctica' : 'lección'}. Puedes repasar tus fallos.`
    : completesModule && !progress?.theoryCompleted
      ? 'Te falta la teoría para completar el módulo.'
      : undefined;
  // Un récord de cuando la práctica tenía más ejercicios no pasa del total.
  const best = progress?.bestScore == null ? null : Math.min(progress.bestScore, total);

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <Header
        title={module ? `Módulo ${module.number} · ${set?.name ?? 'Resultado'}` : 'Resultado'}
      />

      <ScrollView contentContainerStyle={styles.content}>
        <ResultHero awards={awards} title={title} caption={caption} />

        <ResultRow index={0}>
          <ResultStats>
            <ResultStat
              tone={passed ? 'success' : 'danger'}
              label="Resueltos"
              value={`${shown}/${total}`}
            />
            <ResultStat tone="secondary" label="A la primera" value={String(score)} />
            {gained > 0 ? (
              <ResultStat tone="brand" label="Recuperados" value={`+${gained}`} />
            ) : (
              set === null &&
              best !== null && <ResultStat tone="brand" label="Tu mejor" value={String(best)} />
            )}
          </ResultStats>
        </ResultRow>
      </ScrollView>

      <BottomActionBar
        label="Continuar"
        onPress={finish}
        secondary={
          failedCount > 0
            ? [
                {
                  label: failedCount === 1 ? 'Repasar 1 fallo' : `Repasar ${failedCount} fallos`,
                  onPress: reviewFailed,
                },
              ]
            : undefined
        }
      />
    </View>
  );
}

function setMessage(set: PracticeSet | null): string {
  return set === null || set.id === 'mixed' ? '¡Práctica terminada!' : `¡${set.name} completada!`;
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    justifyContent: 'center',
    width: '100%',
    maxWidth: controls.pathMaxWidth,
    alignSelf: 'center',
    padding: spacing.md,
    gap: spacing.lg,
  },
});
