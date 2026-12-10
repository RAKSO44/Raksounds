import { StyleSheet, Text, View } from 'react-native';

import { denominatorOf, Meter } from '@/domain/rhythm';
import { typography, useTheme } from '@/shared/theme';

/** Aire entre la línea y cada número. */
const GAP = 1;
const NUMBER_HEIGHT = typography.timeSignature.lineHeight;
/** Lo que el denominador cuelga bajo la línea, en píxeles. */
export const TIME_SIGNATURE_BELOW = NUMBER_HEIGHT + GAP;

interface TimeSignatureProps {
  meter: Meter;
  /** Dónde va la línea, desde arriba: el numerador va encima y el denominador debajo. */
  lineY: number;
}

/**
 * La cifra indicadora: el numerador sobre la línea y el denominador bajo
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
      accessibilityLabel={`Compás de ${meter.beats} por ${denominator}`}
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
