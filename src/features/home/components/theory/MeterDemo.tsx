import { StyleSheet, Text } from 'react-native';

import {
  barUnitsOf,
  BeatStrength,
  beatStrength,
  Meter,
  meterLabel,
  meterReading,
  noteItem,
} from '@/domain/rhythm';
import { typography, useTheme } from '@/shared/theme';

import { useRhythmDemos } from '../../hooks/useRhythmDemos';
import { DashedBox } from './DashedBox';
import { DemoHint, RhythmDemo } from './RhythmDemo';
import { RichText, Segment } from './RichText';

/** Dos compases, una figura por pulso: lo justo para oír cómo vuelve el pulso fuerte. */
const BARS = 2;

const STRENGTH_NAMES: Record<BeatStrength, string> = {
  strong: 'fuerte',
  semiStrong: 'semifuerte',
  weak: 'débil',
};

/** "Fuerte – débil – débil", sacado de la regla del dominio. */
function strengthPattern(meter: Meter): string {
  const names = Array.from(
    { length: meter.beats },
    (_, beat) => STRENGTH_NAMES[beatStrength(meter, beat)],
  );
  const text = names.join(' – ');
  return text.charAt(0).toUpperCase() + text.slice(1);
}

interface MeterDemoProps {
  demos: ReturnType<typeof useRhythmDemos>;
  meter: Meter;
  /** Dónde se oye este compás. */
  use: readonly Segment[];
}

/** Un compás para escuchar: dos vueltas con su cuenta, cómo se acentúa y dónde se oye. */
export function MeterDemo({ demos, meter, use }: MeterDemoProps) {
  const { colors } = useTheme();
  return (
    <>
      <RhythmDemo
        demos={demos}
        tag={`meter-${meterLabel(meter)}`}
        items={Array.from({ length: BARS * meter.beats }, () => noteItem(meter.beatFigure))}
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
        <RichText segments={use} />
      </DashedBox>
    </>
  );
}

const styles = StyleSheet.create({
  pattern: {
    ...typography.question,
    flexShrink: 0,
  },
});
