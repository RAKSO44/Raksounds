import { useLocalSearchParams } from 'expo-router';

import { parseSingingKind } from '@/domain/singing';
import { useActivityXp } from '@/shared/experience';
import { useScreenRouter } from '@/shared/navigation';

import { SINGING_LABELS } from '../labels';
import { solvedRatio } from '../components/SummaryParts';
import { decodeSingingSummary } from '../summaryParams';
import { useRoundEndSound } from '../hooks/useSoundEffects';
import { SingingSummaryView, SummaryFrame } from '../components';

/** Resultado de una ronda de entonación (ver `SummaryFrame`). */
export function SingingSummaryScreen() {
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
    <SummaryFrame title={SINGING_LABELS[kind]} failed={params.failed} onReview={reviewFailed}>
      {summary !== null && (
        <SingingSummaryView summary={summary} awards={awards} reviewed={reviewed} />
      )}
    </SummaryFrame>
  );
}
