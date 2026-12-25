import { useCallback } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';

import { parsePositions } from '@/domain/ear-training';
import { parseSingingKind } from '@/domain/singing';
import { BottomActionBar, Header, reviewAction } from '@/shared/design-system';
import { useActivityXp } from '@/shared/experience';
import { useHardwareBack, useScreenRouter } from '@/shared/navigation';
import { spacing, useTheme } from '@/shared/theme';

import { SINGING_LABELS } from '../labels';
import { solvedRatio } from '../components/SummaryParts';
import { decodeSingingSummary } from '../summaryParams';
import { useRoundEndSound } from '../hooks/useSoundEffects';
import { SingingSummaryView } from '../components';

/**
 * Resultado de una ronda de entonación. Igual que el de identificación: la ronda
 * se reemplazó, así que "atrás" significa lo mismo que "Continuar".
 */
export function SingingSummaryScreen() {
  const { colors } = useTheme();
  const router = useScreenRouter();
  const params = useLocalSearchParams<{
    kind?: string;
    level?: string;
    scope?: string;
    summary?: string;
    activity?: string;
    failed?: string;
    from?: string;
    reviewed?: string;
  }>();
  const awards = useActivityXp(params.activity);

  const kind = parseSingingKind(params.kind) ?? 'singInterval';
  const summary = decodeSingingSummary(params.summary);

  const reviewed = params.reviewed === '1';
  useRoundEndSound(summary === null ? null : reviewed ? solvedRatio(summary) : summary.accuracy);

  const close = useCallback(() => router.dismissAll(), [router]);
  useHardwareBack(
    useCallback(() => {
      close();
      return true;
    }, [close]),
  );

  const reviewFailed = () =>
    router.replace({
      pathname: '/exercise/sing',
      params: {
        kind,
        level: params.level ?? '',
        scope: params.scope ?? '',
        review: params.failed ?? '',
        from: params.from ?? '',
      },
    });

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <Header title={SINGING_LABELS[kind]} />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {summary !== null && (
          <SingingSummaryView summary={summary} awards={awards} reviewed={reviewed} />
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
