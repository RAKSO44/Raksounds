import { useCallback } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';

import { EXERCISE_KINDS, parseExerciseKind } from '@/domain/ear-training';
import { parsePositions } from '@/domain/review';
import { BottomActionBar, Header, reviewAction } from '@/shared/design-system';
import { useActivityXp } from '@/shared/experience';
import { useHardwareBack, useScreenRouter } from '@/shared/navigation';
import { spacing, useTheme } from '@/shared/theme';

import { MODE_LABELS } from '../labels';
import { solvedRatio } from '../components/SummaryParts';
import { decodeRoundSummary } from '../summaryParams';
import { useRoundEndSound } from '../hooks/useSoundEffects';
import { RoundSummaryView } from '../components';

/**
 * Resultado de una ronda terminada. Es una pantalla propia (y no el último
 * paso de la ronda) porque ya no se responde nada: aquí solo se lee.
 *
 * No hay flecha de volver ni vuelta atrás posible: la ronda que la trajo se
 * reemplazó, así que el "atrás" del sistema significa lo mismo que "Continuar"
 * — cerrar el resultado y volver al menú de Ejercicios.
 */
export function RoundSummaryScreen() {
  const { colors } = useTheme();
  const router = useScreenRouter();
  const params = useLocalSearchParams<{
    mode?: string;
    level?: string;
    summary?: string;
    activity?: string;
    failed?: string;
    from?: string;
    reviewed?: string;
  }>();
  const awards = useActivityXp(params.activity);

  const kind = parseExerciseKind(params.mode) ?? EXERCISE_KINDS[0];
  const summary = decodeRoundSummary(params.summary);

  const reviewed = params.reviewed === '1';
  useRoundEndSound(summary === null ? null : reviewed ? solvedRatio(summary) : summary.accuracy);

  const close = useCallback(() => router.dismissAll(), [router]);
  // Aquí "atrás" significa lo mismo que "Continuar": no hay ronda a la que
  // volver, así que cierra el resultado en vez de dejar pasar el evento.
  useHardwareBack(
    useCallback(() => {
      close();
      return true;
    }, [close]),
  );

  const reviewFailed = () =>
    router.replace({
      pathname: '/exercise/round',
      params: {
        mode: kind,
        level: params.level ?? '',
        review: params.failed ?? '',
        from: params.from ?? '',
      },
    });

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <Header title={MODE_LABELS[kind]} />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {summary !== null && (
          <RoundSummaryView summary={summary} awards={awards} reviewed={reviewed} />
        )}
      </ScrollView>

      <BottomActionBar
        label="Continuar"
        onPress={close}
        secondary={reviewAction(parsePositions(params.failed).length, reviewFailed)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  content: {
    padding: spacing.md,
    paddingBottom: spacing.xl,
  },
});
