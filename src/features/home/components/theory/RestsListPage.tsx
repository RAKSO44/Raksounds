import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { barUnitsOf, FigureId, FOUR_FOUR, noteItem, restItem, RhythmItem } from '@/domain/rhythm';
import { spacing } from '@/shared/theme';

import { useRhythmDemos } from '../../hooks/useRhythmDemos';
import { DashedDivider } from './DashedDivider';
import { FigureDetailBox } from './FigureDetailBox';
import { FiguresTable } from './FiguresTable';
import { REST_DETAILS, restName } from './restDetails';
import { RhythmDemoRow } from './RhythmDemo';
import { RichText, TheoryHeading } from './RichText';
import { TheoryChecklist } from './TheoryChecklist';

/** Tres formas de llenar un compás de 4/4, que suenan distinto. */
const CAPACITY = barUnitsOf(FOUR_FOUR);
const QUARTER_AND_REST = [noteItem('quarter'), restItem('quarter')];
const SAME_LENGTH: readonly { tag: string; label: string; items: readonly RhythmItem[] }[] = [
  { tag: 'halves', label: 'las dos blancas', items: [noteItem('half'), noteItem('half')] },
  {
    tag: 'quarters',
    label: 'las cuatro negras',
    items: Array.from({ length: 4 }, () => noteItem('quarter')),
  },
  {
    tag: 'quarter-rest',
    label: 'las negras con silencios de negra',
    items: [...QUARTER_AND_REST, ...QUARTER_AND_REST],
  },
];

/**
 * Módulo 5 · Página 2: cada figura tiene su silencio, que dura lo mismo. La
 * tabla de figuras con su silencio al lado y, debajo, tres formas de llenar
 * un compás de 4/4 que suenan distinto.
 */
export function RestsListPage() {
  const [selected, setSelected] = useState<FigureId | null>(null);
  const demos = useRhythmDemos();

  return (
    <View style={styles.page}>
      <TheoryHeading>¿Qué silencios existen?</TheoryHeading>
      <RichText
        segments={[
          'Cada figura musical tiene su propio silencio, que ',
          { text: 'dura exactamente lo mismo', mark: 'highlight' },
          '.',
        ]}
      />
      <FiguresTable
        rests
        selected={selected}
        // Tocar la fila ya elegida la deselecciona y vuelve el mensaje por defecto.
        onSelect={(figure) => setSelected((current) => (current === figure ? null : figure))}
      />
      <FigureDetailBox
        figure={selected}
        details={REST_DETAILS}
        titleOf={restName}
        prompt="Selecciona una figura o un silencio para ver su detalle"
      />

      <DashedDivider />

      <TheoryChecklist
        items={[
          {
            segments: [
              'Como ves, ocupar lo mismo ',
              { text: 'NO ES', mark: 'highlight' },
              ' sonar igual:',
            ],
          },
        ]}
      />
      <View style={styles.rows}>
        {SAME_LENGTH.map(({ tag, label, items }) => (
          <RhythmDemoRow
            key={tag}
            demos={demos}
            tag={tag}
            items={items}
            capacity={CAPACITY}
            meter={FOUR_FOUR}
            showTimeSignature
            label={label}
          />
        ))}
      </View>
      <RichText segments={['Todas llenan un compás de 4 pulsos, pero suenan diferentes.']} />
    </View>
  );
}

const styles = StyleSheet.create({
  page: {
    gap: spacing.lg,
  },
  rows: {
    gap: spacing.md,
  },
});
