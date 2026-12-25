import { StyleSheet, View } from 'react-native';

import { RoundSummary, roundOutcome } from '@/domain/ear-training';
import { XpAward } from '@/domain/experience';
import {
  ResultHero,
  ResultRow,
  ResultStat,
  ResultStats,
  SectionCard,
} from '@/shared/design-system';
import { spacing } from '@/shared/theme';

import { INTERVAL_COMPACT_LABELS } from '../labels';
import {
  ACCURACY_TONES,
  correctedLabel,
  formatAccuracy,
  formatSeconds,
  SummaryChip,
  SummaryChips,
  SummaryDetail,
  summaryTitle,
} from './SummaryParts';

interface RoundSummaryViewProps {
  summary: RoundSummary;
  /** La experiencia que dio la ronda. */
  awards: readonly XpAward[];
  /** Es el repaso de los fallos de una ronda, no una ronda entera. */
  reviewed?: boolean;
}

/**
 * Resumen de una ronda de identificación.
 *
 * Primero lo que te llevas (la experiencia) y cómo fue; después las cifras, una
 * por tarjeta, y al final el detalle por intervalo. Entran en ese orden.
 */
export function RoundSummaryView({ summary, awards, reviewed = false }: RoundSummaryViewProps) {
  const outcome = roundOutcome(summary.accuracy);
  return (
    <View style={styles.container}>
      <ResultHero
        awards={awards}
        title={summaryTitle(summary, outcome, reviewed)}
        firstTimeLabel="Nivel superado"
        caption={`${summary.correctCount} de ${summary.total} correctas${correctedLabel(summary.correctedCount)}`}
      />

      <ResultRow index={0}>
        <ResultStats>
          <ResultStat
            tone={ACCURACY_TONES[outcome]}
            label="Precisión"
            value={formatAccuracy(summary.accuracy)}
          />
          <ResultStat
            tone="secondary"
            label="Por pregunta"
            value={formatSeconds(summary.averageMs)}
            unit="s"
          />
          {/* Cuántas veces, de media, hubo que volver a oír una nota YA escuchada
              en la misma pregunta. Con un decimal: redondear escondía justo lo
              que mide (repetir en tres de diez se leía como "0"). */}
          <ResultStat tone="brand" label="Repeticiones" value={summary.averageReplays.toFixed(1)} />
        </ResultStats>
      </ResultRow>

      <ResultRow index={1}>
        <SectionCard icon="flash" title="Tu acierto más rápido">
          {summary.fastestInterval === null || summary.fastestMs === null ? (
            <SummaryDetail>Esta vez no hubo aciertos: vuelve a intentarlo.</SummaryDetail>
          ) : (
            <SummaryChips>
              <SummaryChip
                label={INTERVAL_COMPACT_LABELS[summary.fastestInterval]}
                tone="success"
              />
              <SummaryDetail>en {formatSeconds(summary.fastestMs)} s</SummaryDetail>
            </SummaryChips>
          )}
        </SectionCard>
      </ResultRow>

      <ResultRow index={2}>
        <SectionCard icon="ear-hearing" title="Para repasar">
          {summary.missedIntervals.length === 0 ? (
            <SummaryDetail>
              Ningún intervalo se te resistió.{reviewed ? '' : ' ¡Sube de nivel!'}
            </SummaryDetail>
          ) : (
            <SummaryChips>
              {summary.missedIntervals.map((interval) => (
                <SummaryChip
                  key={interval}
                  label={INTERVAL_COMPACT_LABELS[interval]}
                  tone="danger"
                />
              ))}
            </SummaryChips>
          )}
        </SectionCard>
      </ResultRow>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.md,
  },
});
