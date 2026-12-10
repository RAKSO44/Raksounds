import { StyleSheet, View } from 'react-native';

import { barUnitsOf, Meter, noteItem, RhythmItem } from '@/domain/rhythm';
import { spacing } from '@/shared/theme';

import { useRhythmDemos } from '../../hooks/useRhythmDemos';
import { DashedDivider } from './DashedDivider';
import { DemoHint, RhythmDemo } from './RhythmDemo';
import { RichText, TheoryHeading } from './RichText';
import { ChecklistItem, TheoryChecklist } from './TheoryChecklist';

/** Tres compases de cuatro negras: la agrupación se oye por el acento de cada primer pulso. */
const METER: Meter = { beats: 4, beatFigure: 'quarter' };
const BARS = 3;
const CAPACITY = BARS * barUnitsOf(METER);
const QUARTERS: readonly RhythmItem[] = Array.from({ length: BARS * METER.beats }, () =>
  noteItem('quarter'),
);

const NOTICE: readonly ChecklistItem[] = [
  {
    segments: [
      'Cada compás ',
      { text: 'empieza con un pulso fuerte', mark: 'highlight' },
      '.',
    ],
  },
  {
    segments: [
      'La cuenta ',
      { text: 'vuelve a 1', mark: 'highlight' },
      ' al empezar cada compás.',
    ],
  },
  { segments: ['Mientras el compás no cambie, todos tienen la misma cantidad de pulsos.'] },
];

/**
 * Módulo 4 · Página 1: el compás agrupa los pulsos. Retoma "algunos pulsos
 * son más fuertes que otros" del Módulo 2: el fuerte llega cada cuatro y
 * marca dónde empieza cada grupo. La línea cuenta los pulsos y suena con el
 * primero de cada compás acentuado.
 */
export function MeterWhatPage() {
  const demos = useRhythmDemos();

  return (
    <View style={styles.page}>
      <TheoryHeading>¿Qué es un compás?</TheoryHeading>
      <RichText
        segments={[
          'En el módulo de Pulso y tempo vimos que algunos ',
          { text: 'pulsos', mark: 'heart' },
          ' son más fuertes que otros.',
        ]}
      />
      <RichText
        segments={[
          'Esos pulsos fuertes llegan cada cierta cantidad de pulsos, y así la música se ordena en grupos. Cada grupo es un ',
          { text: 'compás', mark: 'highlight' },
          '.',
        ]}
      />

      <RhythmDemo
        demos={demos}
        tag="bars"
        items={QUARTERS}
        capacity={CAPACITY}
        meter={METER}
        showCount
        finalBar
        label="tres compases de cuatro pulsos"
        header={<DemoHint>Escucha: el primer pulso de cada compás suena más fuerte.</DemoHint>}
      />

      <RichText
        segments={[
          'Aquí, cada compás tiene ',
          { text: '4 pulsos', mark: 'circle' },
          '. Para seguirlo, se cuenta "1, 2, 3, 4" y se vuelve a empezar.',
        ]}
      />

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
});
