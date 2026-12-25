import { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { controls, radii, spacing, typography, useTheme } from '@/shared/theme';

import { PushButtonTone, resolveTone } from './PushButton';

/** Fila de cifras de un resultado, repartidas a partes iguales. */
export function ResultStats({ children }: { children: ReactNode }) {
  return <View style={styles.row}>{children}</View>;
}

interface ResultStatProps {
  /** Color de la tarjeta: cada medida tiene el suyo. */
  tone: PushButtonTone;
  label: string;
  value: string;
  /** Unidad de la cifra, más chica ("s", "cents"). */
  unit?: string;
}

/**
 * Una cifra del resultado: el rótulo sobre el color de la tarjeta y el número
 * dentro, en su recuadro. Un solo dato por tarjeta.
 */
export function ResultStat({ tone, label, value, unit }: ResultStatProps) {
  const { colors } = useTheme();
  const { face, onFace } = resolveTone(tone, colors);
  return (
    <View style={[styles.card, { backgroundColor: face }]}>
      <Text style={[styles.label, { color: onFace }]}>{label}</Text>
      <View style={[styles.box, { backgroundColor: colors.background }]}>
        <Text style={[styles.value, { color: colors.textPrimary }]}>
          {value}
          {unit !== undefined && (
            <Text style={[styles.unit, { color: colors.textSecondary }]}> {unit}</Text>
          )}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  card: {
    flex: 1,
    padding: controls.resultStatBorder,
    borderRadius: radii.lg,
  },
  label: {
    ...typography.caption,
    textAlign: 'center',
    paddingVertical: spacing.xs,
  },
  box: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.md,
    // Concéntrico con la tarjeta: su radio menos el borde de color.
    borderRadius: radii.lg - controls.resultStatBorder,
  },
  value: {
    ...typography.headerTitle,
    textAlign: 'center',
  },
  unit: {
    ...typography.caption,
  },
});
