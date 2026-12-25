import { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { RoundOutcome } from '@/domain/ear-training';
import { PushButtonTone } from '@/shared/design-system';
import { radii, spacing, typography, useTheme } from '@/shared/theme';

/**
 * Piezas comunes de los resúmenes de ronda (identificación y entonación): los
 * textos y colores según cómo fue, y las etiquetas de lo acertado o fallado. El
 * titular y las tarjetas de cifras son del design system (`ResultHero`,
 * `ResultStat`): los comparten con las lecciones del Home.
 */

/** Segundos con un decimal: "2.4". */
export function formatSeconds(ms: number): string {
  return (ms / 1000).toFixed(1);
}

/** El titular de una ronda, según cómo fue. */
const ROUND_TITLES: Record<RoundOutcome, string> = {
  great: '¡Excelente ronda!',
  passed: '¡Buen trabajo!',
  failed: 'Sigue practicando',
};

/** Lo que se cuenta de un resultado para saber cuánto quedó resuelto. */
interface SolvedCounts {
  readonly total: number;
  readonly correctCount: number;
  readonly correctedCount: number;
}

/** Proporción resuelta de un repaso: ahí corregir vale igual que acertar. */
export function solvedRatio({ total, correctCount, correctedCount }: SolvedCounts): number {
  return total === 0 ? 0 : (correctCount + correctedCount) / total;
}

/** El titular del resultado: de la ronda o del repaso de sus fallos. */
export function summaryTitle(
  summary: SolvedCounts,
  outcome: RoundOutcome,
  reviewed: boolean,
): string {
  if (!reviewed) return ROUND_TITLES[outcome];
  return solvedRatio(summary) === 1 ? '¡Fallos resueltos!' : 'Repaso terminado';
}

/** Color de la precisión: verde si dominó la ronda, ámbar a medias y rojo si toca repetirla. */
export const ACCURACY_TONES: Record<RoundOutcome, PushButtonTone> = {
  great: 'success',
  passed: 'warning',
  failed: 'danger',
};

export const formatAccuracy = (accuracy: number) => `${Math.round(accuracy * 100)}%`;

/** Texto secundario dentro de una tarjeta del resumen. */
export function SummaryDetail({ children }: { children: ReactNode }) {
  const { colors } = useTheme();
  return <Text style={[styles.detail, { color: colors.textSecondary }]}>{children}</Text>;
}

/** Fila de etiquetas que envuelve a la línea siguiente si no caben. */
export function SummaryChips({ children }: { children: ReactNode }) {
  return <View style={styles.chips}>{children}</View>;
}

/**
 * Etiqueta de un dato del resumen. Verde para lo acertado y rojo para lo
 * fallado; el color es el MISMO en claro y oscuro (tokens `result*`), porque es
 * un dato que hay que reconocer de un vistazo y no una superficie del tema.
 */
export function SummaryChip({ label, tone }: { label: string; tone: 'success' | 'danger' }) {
  const { colors } = useTheme();
  const background = tone === 'success' ? colors.resultSuccess : colors.resultDanger;
  const foreground = tone === 'success' ? colors.resultSuccessText : colors.resultDangerText;

  return (
    <View style={[styles.chip, { backgroundColor: background }]}>
      <Text style={[styles.chipLabel, { color: foreground }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  detail: {
    ...typography.chip,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: spacing.sm,
  },
  chip: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    // Menos redondeado que una píldora: es una etiqueta de dato, no un botón.
    borderRadius: radii.sm,
  },
  chipLabel: {
    ...typography.chip,
  },
});

/** Lo corregido al reintentar, en su propia línea: no cambia la nota. */
export function correctedLabel(count: number): string {
  return count > 0 ? `\nCorregidas al reintentar: ${count}` : '';
}
