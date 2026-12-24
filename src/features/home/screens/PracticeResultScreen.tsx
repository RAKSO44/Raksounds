import { useCallback, useEffect, useRef, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';

import {
  isPracticePassed,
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
import { useHardwareBack } from '@/shared/navigation';
import { controls, motion, spacing, useTheme } from '@/shared/theme';

import { useLessonSounds } from '../hooks/useLessonSounds';
import { useLessonProgressStore } from '@/shared/lesson-progress';

/**
 * Cuenta de `from` a `to` de uno en uno tras una pausa: el "+3" que sube el
 * resultado al volver de "Reintentar fallos". Sin nada que sumar, se queda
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

/**
 * Resultado de un intento: aciertos sobre el total del módulo y si con eso se
 * completa la práctica (80 %: 12/15, 9/11…). No aprobar no penaliza, y un completado anterior nunca se pierde.
 *
 * Si hubo fallos, "Reintentar fallos" (neutro, sobre "Continuar") repite
 * SOLO esas posiciones con ejercicios nuevos; al volver, el resultado suma lo
 * recuperado ("+3", 12 → 15) y eso cuenta para completar la práctica.
 *
 * En una lección (`set`) los fallos ya se recuperaron dentro: siempre está
 * completada, y la cifra cuenta los aciertos a la primera.
 */
export function PracticeResultScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const params = useLocalSearchParams<{
    module?: string;
    set?: string;
    completed?: string;
    score?: string;
    gained?: string;
    failed?: string;
    activity?: string;
  }>();
  const awards = useActivityXp(params.activity);
  const module = moduleById(params.module);
  const set = module === undefined ? null : practiceSetOf(module.id, params.set);
  const total = module === undefined ? 0 : practiceLength(module.id, set?.id);
  const score = Math.max(0, Math.min(total, Number(params.score) || 0));
  const gained = Math.max(0, Math.min(score, Number(params.gained) || 0));
  const failed = params.failed ?? '';
  const passed = set !== null || isPracticePassed(score, total);
  const shown = useCountUp(score - gained, score);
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

  const retryFailed = () =>
    module !== undefined &&
    router.replace({
      pathname: '/lesson/practice',
      params: { module: module.id, retry: failed, base: String(score) },
    });

  const completesModule = passed && (set === null || params.completed === '1');
  const title = !passed
    ? 'Sigue practicando'
    : !completesModule
      ? setMessage(set)
      : progress?.theoryCompleted
        ? '¡Módulo completado!'
        : '¡Práctica completada!';
  const caption = !passed
    ? `Necesitas ${practicePassScore(total)} aciertos para completar la práctica.`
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
              label={set === null ? 'Aciertos' : 'A la primera'}
              value={`${shown}/${total}`}
            />
            {set !== null && score < total && (
              <ResultStat tone="secondary" label="Corregidos" value={String(total - score)} />
            )}
            {gained > 0 && <ResultStat tone="secondary" label="Recuperados" value={`+${gained}`} />}
            {set === null && best !== null && (
              <ResultStat tone="brand" label="Tu mejor" value={`${best}/${total}`} />
            )}
          </ResultStats>
        </ResultRow>
      </ScrollView>

      <BottomActionBar
        label="Continuar"
        onPress={finish}
        secondary={
          set === null && failed !== '' && score < total
            ? [{ label: 'Reintentar fallos', onPress: retryFailed }]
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
