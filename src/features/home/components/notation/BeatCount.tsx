import { StyleSheet, Text, View } from 'react-native';

import { beatCount, beatStrength, BeatStrength, beatUnitsOf, Meter } from '@/domain/rhythm';
import { controls, ThemeColors, typography, useTheme } from '@/shared/theme';

/** Ancho de la caja de cada número: centrado bajo el inicio de su pulso. */
const NUMBER_WIDTH = controls.beatCountHeight;

interface BeatCountProps {
  meter: Meter;
  /** Lo que mide la línea, en semicorcheas. */
  capacity: number;
  /** El ancho de la línea, en píxeles. */
  width: number;
  /** Dónde va lo que empieza en `units` (ver `lineLayout`): cada número, bajo su pulso. */
  xOf: (units: number) => number;
  /** El pulso (desde 0) cuyo número falta: va un "?" en su lugar. */
  hiddenBeat?: number;
  /** Todos los números del mismo color: no se dice cuál es el fuerte. */
  flat?: boolean;
}

/**
 * La cuenta de los pulsos bajo la línea: "1 2 3 | 1 2 3", que vuelve a 1 en
 * cada compás. El color dice cuánto pesa cada pulso: el fuerte en el rojo del
 * pulso, el semifuerte oscuro y los débiles tenues.
 */
export function BeatCount({
  meter,
  capacity,
  width,
  xOf,
  hiddenBeat,
  flat = false,
}: BeatCountProps) {
  const { colors } = useTheme();
  const beatUnits = beatUnitsOf(meter);
  const beats = Math.floor(capacity / beatUnits);

  return (
    <View style={[styles.row, { width }]}>
      {Array.from({ length: beats }, (_, beat) => (
        <Text
          key={beat}
          style={[
            styles.number,
            { left: xOf(beat * beatUnits) - NUMBER_WIDTH / 2 },
            beat === hiddenBeat
              ? { color: colors.secondaryText }
              : strengthStyle(flat ? 'weak' : beatStrength(meter, beat), colors),
          ]}
        >
          {beat === hiddenBeat ? '?' : beatCount(meter, beat)}
        </Text>
      ))}
    </View>
  );
}

function strengthStyle(strength: BeatStrength, colors: ThemeColors) {
  switch (strength) {
    case 'strong':
      return { color: colors.heart };
    case 'semiStrong':
      return { color: colors.textPrimary };
    case 'weak':
      return { color: colors.textSecondary };
  }
}

const styles = StyleSheet.create({
  row: {
    height: controls.beatCountHeight,
  },
  number: {
    ...typography.chip,
    position: 'absolute',
    top: 0,
    width: NUMBER_WIDTH,
    lineHeight: controls.beatCountHeight,
    textAlign: 'center',
    flexShrink: 0,
  },
});
