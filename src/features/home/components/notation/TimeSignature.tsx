import { StyleSheet, Text, View } from 'react-native';

import { denominatorOf, Meter, meterReading } from '@/domain/rhythm';
import { controls, typography, useTheme } from '@/shared/theme';

/** Aire entre la línea y cada número. */
const GAP = 1;
const NUMBER_HEIGHT = typography.timeSignature.lineHeight;
/** Lo que el denominador cuelga bajo la línea, en píxeles. */
export const TIME_SIGNATURE_BELOW = NUMBER_HEIGHT + GAP;
/** El ancho que se le reserva al principio de un compás, en píxeles. */
export const TIME_SIGNATURE_WIDTH = controls.scoreLineMeterWidth * controls.scoreLineSpace;

interface TimeSignatureProps {
  meter: Meter;
  /** Dónde va la línea, desde arriba: el numerador va encima y el denominador debajo. */
  lineY: number;
}

/**
 * El indicador de compás: el numerador sobre la línea y el denominador bajo
 * ella, uno encima del otro y sin raya entre los dos. Ocupa todo el ancho
 * de su contenedor.
 */
export function TimeSignature({ meter, lineY }: TimeSignatureProps) {
  const { colors } = useTheme();
  const denominator = denominatorOf(meter);
  const style = [styles.number, { color: colors.textPrimary }];

  return (
    <View
      accessible
      accessibilityLabel={`Compás de ${meterReading(meter)}`}
      style={StyleSheet.absoluteFill}
    >
      <Text style={[style, { top: lineY - GAP - NUMBER_HEIGHT }]}>{meter.beats}</Text>
      <Text style={[style, { top: lineY + GAP }]}>{denominator}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  number: {
    ...typography.timeSignature,
    position: 'absolute',
    left: 0,
    right: 0,
    textAlign: 'center',
    flexShrink: 0,
  },
});
