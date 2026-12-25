import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { FOUR_FOUR, Meter, meterLabel, meterReading, METERS } from '@/domain/rhythm';
import { PushButton } from '@/shared/design-system';
import { spacing } from '@/shared/theme';

import { useRhythmDemos } from '../../hooks/useRhythmDemos';
import { DashedDivider } from './DashedDivider';
import { MeterDemo } from './MeterDemo';
import { RichText, Segment, TheoryHeading } from './RichText';
import { ChecklistItem, TheoryChecklist } from './TheoryChecklist';

/** Los dos con pulso de negra. El 6/8 tiene su propio módulo, tras el puntillo. */
const QUARTER_METERS: readonly Meter[] = METERS.filter((meter) => meter.beatFigure === 'quarter');

/** Dónde se oye cada compás. */
const USES: Record<string, readonly Segment[]> = {
  '3/4': ['Es el compás del ', { text: 'vals', mark: 'highlight' }, '.'],
  '4/4': [
    'Es el ',
    { text: 'más usado', mark: 'highlight' },
    ' en el pop y el rock. A veces, en vez de 4/4, se escribe una letra C.',
  ],
};

const NOTICE: readonly ChecklistItem[] = [
  {
    segments: [
      'El ',
      { text: 'primer pulso', mark: 'highlight' },
      ' de cada compás siempre es el fuerte.',
    ],
  },
  {
    segments: [
      'En 4/4, el tercer pulso es ',
      { text: 'semifuerte', mark: 'highlight' },
      ': más que los débiles, menos que el primero.',
    ],
  },
];

/**
 * Módulo 4 · Página 3: la métrica, con los compases más comunes (3/4 y
 * 4/4). Se elige uno y se oyen dos compases con su pulso fuerte; debajo,
 * cómo se acentúa y dónde se escucha.
 */
export function MetersPage() {
  const demos = useRhythmDemos();
  const [meter, setMeter] = useState<Meter>(FOUR_FOUR);
  const label = meterLabel(meter);

  return (
    <View style={styles.page}>
      <TheoryHeading>La métrica</TheoryHeading>
      <RichText
        segments={[
          'Dentro del compás hay pulsos fuertes y débiles. Cómo se reparten se llama ',
          { text: 'métrica', mark: 'highlight' },
          '.',
        ]}
      />
      <RichText
        segments={[
          'Los compases más comunes son el ',
          { text: '3/4', mark: 'highlight' },
          ' y el ',
          { text: '4/4', mark: 'highlight' },
          '. Elige uno y escucha su métrica:',
        ]}
      />

      <View style={styles.selector}>
        {QUARTER_METERS.map((option) => {
          const optionLabel = meterLabel(option);
          return (
            <PushButton
              key={optionLabel}
              label={optionLabel}
              variant={optionLabel === label ? 'solid' : 'selectable'}
              accessibilityLabel={`Compás de ${meterReading(option)}`}
              onPress={() => {
                demos.stop();
                setMeter(option);
              }}
              style={styles.option}
            />
          );
        })}
      </View>

      <MeterDemo demos={demos} meter={meter} use={USES[label]} />

      <DashedDivider />

      <TheoryChecklist items={NOTICE} />
    </View>
  );
}

const styles = StyleSheet.create({
  page: {
    gap: spacing.lg,
  },
  selector: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  option: {
    flex: 1,
  },
});
