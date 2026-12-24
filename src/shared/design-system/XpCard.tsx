import { StyleSheet, Text, View } from 'react-native';

import { XpAward, XpConcept } from '@/domain/experience';
import { spacing, typography, useTheme } from '@/shared/theme';

import { SectionCard } from './SectionCard';

const CONCEPT_LABELS: Record<XpConcept, string> = {
  Base: 'Por terminar',
  PrimeraVez: 'Completado por primera vez',
  Precision: 'Por tus aciertos',
  Correccion: 'Por corregir errores',
};

interface XpCardProps {
  awards: readonly XpAward[];
}

/** Lo que dio una actividad: "+19 XP" y de dónde sale cada punto. Sin puntos, nada. */
export function XpCard({ awards }: XpCardProps) {
  const { colors } = useTheme();
  if (awards.length === 0) return null;
  const total = awards.reduce((sum, award) => sum + award.points, 0);

  return (
    <SectionCard icon="lightning-bolt" title={`+${total} XP`}>
      <View style={styles.rows}>
        {awards.map(({ concept, points }) => (
          <View key={concept} style={styles.row}>
            <Text style={[styles.label, { color: colors.textSecondary }]}>
              {CONCEPT_LABELS[concept]}
            </Text>
            <Text style={[styles.points, { color: colors.textPrimary }]}>{points} XP</Text>
          </View>
        ))}
      </View>
    </SectionCard>
  );
}

const styles = StyleSheet.create({
  rows: {
    gap: spacing.sm,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  label: {
    ...typography.chip,
    flex: 1,
  },
  points: {
    ...typography.chip,
  },
});
