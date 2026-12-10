import { StyleSheet, Text, View } from 'react-native';

import { spacing, typography, useTheme } from '@/shared/theme';

import { BarLineKind, BarLineSample } from '../notation/BarLineSample';
import { DashedDivider } from './DashedDivider';
import { RichText, Segment, TheoryHeading } from './RichText';
import { ChecklistItem, TheoryChecklist } from './TheoryChecklist';

interface BarLineInfo {
  readonly kind: BarLineKind;
  readonly name: string;
  readonly use: readonly Segment[];
}

const BAR_LINES: readonly BarLineInfo[] = [
  {
    kind: 'single',
    name: 'Barra de compás',
    use: ['Separa un compás del siguiente.'],
  },
  {
    kind: 'double',
    name: 'Doble barra',
    use: ['Separa dos partes de una canción, o avisa de un cambio (por ejemplo, de compás).'],
  },
  {
    kind: 'final',
    name: 'Barra final',
    use: [
      'Una línea fina y otra gruesa: marca ',
      { text: 'el final', mark: 'highlight' },
      ' de la obra.',
    ],
  },
];

const NOTICE: readonly ChecklistItem[] = [
  {
    segments: [
      'Las barras ',
      { text: 'no suenan ni duran', mark: 'highlight' },
      ': solo ordenan lo escrito.',
    ],
  },
  { segments: ['Lo que hay entre dos barras de compás es un compás.'] },
];

/**
 * Módulo 4 · Página 2: las barras de compás. Cada una dibujada sobre un
 * trozo de línea, con su nombre y para qué sirve.
 */
export function BarLinesPage() {
  const { colors } = useTheme();

  return (
    <View style={styles.page}>
      <TheoryHeading>Las barras de compás</TheoryHeading>
      <RichText
        segments={[
          'Para ver dónde empieza y termina cada compás, en la partitura se dibujan ',
          { text: 'líneas verticales', mark: 'highlight' },
          ' que los separan: las barras de compás.',
        ]}
      />
      <RichText segments={['Hay tres que vas a ver muy seguido:']} />

      <View style={styles.list}>
        {BAR_LINES.map(({ kind, name, use }) => (
          <View key={kind} style={styles.row}>
            <BarLineSample kind={kind} />
            <View style={styles.text}>
              <Text style={[styles.name, { color: colors.textPrimary }]}>{name}</Text>
              <RichText segments={use} />
            </View>
          </View>
        ))}
      </View>

      <DashedDivider />

      <RichText segments={['Nota que:']} />
      <TheoryChecklist items={NOTICE} />
    </View>
  );
}

const styles = StyleSheet.create({
  page: {
    gap: spacing.lg,
  },
  list: {
    gap: spacing.lg,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  text: {
    flex: 1,
    gap: spacing.xs,
  },
  name: {
    ...typography.question,
    flexShrink: 0,
  },
});
