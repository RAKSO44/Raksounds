import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import {
  barUnitsOf,
  BeatStrength,
  beatStrength,
  Meter,
  meterLabel,
  meterReading,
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

/** Dos compases, una figura por pulso: lo justo para oír cómo vuelve el pulso fuerte. */
const BARS = 2;

const STRENGTH_NAMES: Record<BeatStrength, string> = {
  strong: 'fuerte',
  semiStrong: 'semifuerte',
  weak: 'débil',
};

/** Dónde se oye cada compás. */
const USES: Record<string, readonly Segment[]> = {
  '3/4': ['Es el compás del ', { text: 'vals', mark: 'highlight' }, '.'],
  '4/4': [
    'Es el ',
    { text: 'más usado', mark: 'highlight' },
    ' en el pop y el rock. A veces, en vez de 4/4, se escribe una letra C.',
  ],
  '6/8': [
    'Aquí el ',
    { text: 'pulso', mark: 'heart' },
    ' es la corchea: se cuenta "1, 2, 3, 4, 5, 6". Se oye en muchas ',
    { text: 'baladas', mark: 'highlight' },
    ' y canciones de cuna.',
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
      'En 4/4 y en 6/8, el pulso de la mitad es ',
      { text: 'semifuerte', mark: 'highlight' },
      ': más que los débiles, menos que el primero.',
    ],
  },
];

/** "Fuerte – débil – débil", sacado de la regla del dominio. */
function strengthPattern(meter: Meter): string {
  const names = Array.from(
    { length: meter.beats },
    (_, beat) => STRENGTH_NAMES[beatStrength(meter, beat)],
  );
  const text = names.join(' – ');
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/**
 * Módulo 4 · Página 3: la métrica, con los compases más comunes (3/4, 4/4 y
 * 6/8). Se elige uno y se oyen dos compases con su pulso fuerte; debajo,
 * cómo se acentúa y dónde se escucha.
 */
export function MetersPage() {
  const { colors } = useTheme();
  const demos = useRhythmDemos();
  const [meter, setMeter] = useState<Meter>(METERS[1]);
  const label = meterLabel(meter);
  const items = Array.from({ length: BARS * meter.beats }, () => noteItem(meter.beatFigure));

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
          ', el ',
          { text: '4/4', mark: 'highlight' },
          ' y el ',
          { text: '6/8', mark: 'highlight' },
          '. Elige uno y escucha su métrica:',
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

      <RhythmDemo
        demos={demos}
        tag={`meter-${label}`}
        items={items}
        capacity={BARS * barUnitsOf(meter)}
        meter={meter}
        showTimeSignature
        showCount
        label={`dos compases de ${meterReading(meter)}`}
        header={<DemoHint>Escucha dónde cae el pulso fuerte y cuenta en voz alta.</DemoHint>}
      />

      <DashedBox>
        <Text style={[styles.pattern, { color: colors.textPrimary }]}>
          {strengthPattern(meter)}
        </Text>
        <RichText segments={USES[label]} />
      </DashedBox>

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
  pattern: {
    ...typography.question,
    flexShrink: 0,
  },
});
