import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import {
  barUnitsOf,
  BeatStrength,
  beatStrength,
  denominatorOf,
  Meter,
  meterLabel,
  METERS,
  noteItem,
} from '@/domain/rhythm';
import { PushButton } from '@/shared/design-system';
import { spacing, typography, useTheme } from '@/shared/theme';

import { useRhythmDemos } from '../../hooks/useRhythmDemos';
import { DashedBox } from './DashedBox';
import { DashedDivider } from './DashedDivider';
import { DemoHint, RhythmDemo } from './RhythmDemo';
import { RichText, Segment, TheoryHeading } from './RichText';
import { ChecklistItem, TheoryChecklist } from './TheoryChecklist';

/** Dos compases de negras: lo justo para oír cómo vuelve el pulso fuerte. */
const BARS = 2;

const STRENGTH_NAMES: Record<BeatStrength, string> = {
  strong: 'fuerte',
  semiStrong: 'semifuerte',
  weak: 'débil',
};

/** Dónde se oye cada compás. */
const USES: Record<string, readonly Segment[]> = {
  '2/4': ['Es el compás de muchas ', { text: 'marchas', mark: 'highlight' }, ' y polkas.'],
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
      'En 4/4, el tercero es ',
      { text: 'semifuerte', mark: 'highlight' },
      ': más que los débiles, menos que el primero.',
    ],
  },
];

/** "Fuerte – débil – débil", sacado de la regla del dominio. */
function strengthPattern(meter: Meter): string {
  const names = Array.from({ length: meter.beats }, (_, beat) =>
    STRENGTH_NAMES[beatStrength(meter, beat)],
  );
  const text = names.join(' – ');
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/**
 * Módulo 4 · Página 4: los compases de 2/4, 3/4 y 4/4. Se elige uno y se
 * oyen dos compases con su pulso fuerte; debajo, cómo se acentúa y dónde
 * se escucha.
 */
export function MetersPage() {
  const { colors } = useTheme();
  const demos = useRhythmDemos();
  const [meter, setMeter] = useState<Meter>(METERS[2]);
  const label = meterLabel(meter);
  const items = Array.from({ length: BARS * meter.beats }, () => noteItem('quarter'));

  return (
    <View style={styles.page}>
      <TheoryHeading>Compases de 2/4, 3/4 y 4/4</TheoryHeading>
      <RichText
        segments={[
          'Son los compases más comunes. En los tres, el ',
          { text: 'pulso', mark: 'heart' },
          ' es la negra: lo que cambia es ',
          { text: 'cuántos pulsos', mark: 'highlight' },
          ' tiene cada compás.',
        ]}
      />

      <View style={styles.selector}>
        {METERS.map((option) => {
          const optionLabel = meterLabel(option);
          return (
            <PushButton
              key={optionLabel}
              label={optionLabel}
              variant={optionLabel === label ? 'solid' : 'selectable'}
              accessibilityLabel={`Compás de ${option.beats} por ${denominatorOf(option)}`}
              onPress={() => {
                demos.stop();
                setMeter(option);
              }}
              style={styles.option}
            />
          );
        })}
      </View>

      <RhythmDemo
        demos={demos}
        tag={`meter-${label}`}
        items={items}
        capacity={BARS * barUnitsOf(meter)}
        meter={meter}
        showTimeSignature
        showCount
        finalBar
        label={`dos compases de ${meter.beats} por ${denominatorOf(meter)}`}
        header={<DemoHint>Escucha dónde cae el pulso fuerte y cuenta en voz alta.</DemoHint>}
      />

      <DashedBox>
        <Text style={[styles.pattern, { color: colors.textPrimary }]}>{strengthPattern(meter)}</Text>
        <RichText segments={USES[label]} />
      </DashedBox>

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
  selector: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  option: {
    flex: 1,
  },
  pattern: {
    ...typography.question,
    flexShrink: 0,
  },
});
