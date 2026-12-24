import { StyleSheet, View } from 'react-native';

import { roundOutcome } from '@/domain/ear-training';
import { SingingSummary } from '@/domain/singing';
import { XpAward } from '@/domain/experience';
import {
  ResultHero,
  ResultRow,
  ResultStat,
  ResultStats,
  SectionCard,
} from '@/shared/design-system';
import { spacing } from '@/shared/theme';

import { singingTargetLabel, tendencyLabel } from '../labels';
import {
  ACCURACY_TONES,
  formatAccuracy,
  formatSeconds,
  ROUND_TITLES,
  SummaryChip,
  SummaryChips,
  SummaryDetail,
} from './SummaryParts';

interface SingingSummaryViewProps {
  summary: SingingSummary;
  /** La experiencia que dio la ronda. */
  awards: readonly XpAward[];
}

/**
 * Resumen de una ronda de entonación. Misma jerarquía que el de identificación
 * (titular, cifras, detalle), pero la cifra que importa aquí es la AFINACIÓN:
 * cuántos cents, de media, se separó la voz de la nota cuando dio con ella, y
 * hacia dónde tiende a irse.
 */
export function SingingSummaryView({ summary, awards }: SingingSummaryViewProps) {
  const outcome = roundOutcome(summary.accuracy);
  return (
    <View style={styles.container}>
      <ResultHero awards={awards} title={ROUND_TITLES[outcome]} caption={hitsLabel(summary)} />

      <ResultRow index={0}>
        <ResultStats>
          <ResultStat
            tone={ACCURACY_TONES[outcome]}
            label="Precisión"
            value={formatAccuracy(summary.accuracy)}
          />
          <ResultStat
            tone="brand"
            label="Desvío medio"
            value={
              summary.averageCentsOff === null ? '—' : `${Math.round(summary.averageCentsOff)}`
            }
            unit="cents"
          />
          <ResultStat
            tone="secondary"
            label="Por pregunta"
            value={formatSeconds(summary.averageMs)}
            unit="s"
          />
        </ResultStats>
      </ResultRow>

      <ResultRow index={1}>
        <SectionCard icon="microphone" title="Tu afinación">
          <SummaryDetail>{tendencyLabel(summary.tendencyCents)}</SummaryDetail>
        </SectionCard>
      </ResultRow>

      <ResultRow index={2}>
        <SectionCard icon="ear-hearing" title="Para repasar">
          {summary.missedTargets.length === 0 ? (
            <SummaryDetail>Todo afinado. ¡Sube de nivel!</SummaryDetail>
          ) : (
            <SummaryChips>
              {summary.missedTargets.map((target) => {
                const label = singingTargetLabel(target);
                return <SummaryChip key={label} label={label} tone="danger" />;
              })}
            </SummaryChips>
          )}
        </SectionCard>
      </ResultRow>
    </View>
  );
}

/** Los "casi" (½ punto) se nombran para que el porcentaje cuadre; lo corregido no suma. */
function hitsLabel(summary: SingingSummary): string {
  const close = summary.closeCount > 0 ? ` · ${summary.closeCount} casi (½ punto)` : '';
  const corrected =
    summary.correctedCount > 0 ? `\nCorregidas al reintentar: ${summary.correctedCount}` : '';
  return `${summary.correctCount} de ${summary.total} correctas${close}${corrected}`;
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.md,
  },
});
