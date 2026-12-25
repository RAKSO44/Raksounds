import { useLocalSearchParams } from 'expo-router';

import { EXERCISE_KINDS, parseExerciseKind } from '@/domain/ear-training';
import { useActivityXp } from '@/shared/experience';
import { useScreenRouter } from '@/shared/navigation';

import { MODE_LABELS } from '../labels';
import { solvedRatio } from '../components/SummaryParts';
import { decodeRoundSummary } from '../summaryParams';
import { useRoundEndSound } from '../hooks/useSoundEffects';
import { RoundSummaryView, SummaryFrame } from '../components';

/** Resultado de una ronda de identificación (ver `SummaryFrame`). */
export function RoundSummaryScreen() {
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
    <SummaryFrame title={MODE_LABELS[kind]} failed={params.failed} onReview={reviewFailed}>
      {summary !== null && (
        <RoundSummaryView summary={summary} awards={awards} reviewed={reviewed} />
      )}
    </SummaryFrame>
  );
}
