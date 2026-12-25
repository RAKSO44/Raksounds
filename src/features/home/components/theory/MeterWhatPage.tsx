import { StyleSheet, View } from 'react-native';

import { barUnitsOf, Meter, noteItem, RhythmItem } from '@/domain/rhythm';
import { spacing } from '@/shared/theme';

import { useRhythmDemos } from '../../hooks/useRhythmDemos';
import { DashedDivider } from './DashedDivider';
import { DemoHint, RhythmDemo } from './RhythmDemo';
import { RichText, TheoryHeading } from './RichText';
import { ChecklistItem, TheoryChecklist } from './TheoryChecklist';

/** Dos compases de cuatro negras: cada llave señala uno, y el primer pulso de cada uno suena acentuado. */
const METER: Meter = { beats: 4, beatFigure: 'quarter' };
const BARS = 2;
const CAPACITY = BARS * barUnitsOf(METER);
const QUARTERS: readonly RhythmItem[] = Array.from({ length: BARS * METER.beats }, () =>
  noteItem('quarter'),
);

const NOTICE: readonly ChecklistItem[] = [
  {
    segments: ['Cada compás ', { text: 'empieza con un pulso fuerte', mark: 'highlight' }, '.'],
  },
  {
    segments: ['La cuenta ', { text: 'vuelve a 1', mark: 'highlight' }, ' en cada compás.'],
  },
  {
    segments: [
      'La barra de compás ',
      { text: 'no suena ni dura', mark: 'highlight' },
      ': solo separa un compás del siguiente.',
    ],
  },
];

/**
 * Módulo 4 · Página 1: qué es un compás, dicho de frente (un grupo de
 * pulsos, como una cajita) y la barra que separa uno de otro. Dos compases
 * con una llave "un compás" bajo cada uno, contados y con el primer pulso
 * acentuado al sonar.
 */
export function MeterWhatPage() {
  const demos = useRhythmDemos();

  return (
    <View style={styles.page}>
      <TheoryHeading>¿Qué es un compás?</TheoryHeading>
      <RichText
        segments={[
          'Un ',
          { text: 'compás', mark: 'highlight' },
          ' es un grupo de ',
          { text: 'pulsos', mark: 'heart' },
          ': como una cajita donde siempre caben los mismos.',
        ]}
      />
      <RichText
        segments={[
          'Cada compás se separa del siguiente con una ',
          { text: 'barra de compás', mark: 'highlight' },
          ', una línea vertical.',
        ]}
      />

      <RhythmDemo
        demos={demos}
        tag="bars"
        items={QUARTERS}
        capacity={CAPACITY}
        meter={METER}
        showCount
        showBarBraces
        label="dos compases de cuatro pulsos"
        header={<DemoHint>Escucha: el primer pulso de cada compás suena más fuerte.</DemoHint>}
      />

      <DashedDivider />

      <TheoryChecklist items={NOTICE} />
    </View>
  );
}

const styles = StyleSheet.create({
  page: {
    gap: spacing.lg,
  },
});
