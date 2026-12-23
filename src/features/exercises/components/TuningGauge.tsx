import { useEffect, useState } from 'react';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';

import { GAUGE_RANGE_CENTS, SingingVerdict, tuningGaugeReading } from '@/domain/singing';
import { controls, motion, ThemeColors, useTheme } from '@/shared/theme';

import { GaugeEdge, gaugeMarkerStyle, GaugeScale } from './GaugeScale';

interface TuningGaugeProps {
  /** Desviación respecto a la nota pedida (ver `SingingEvaluation.centsOff`). */
  centsOff: number;
  verdict: SingingVerdict;
  /** Nota pedida, ya formateada: es el centro de la escala. */
  targetLabel: string;
}

function markerColor(verdict: SingingVerdict, colors: ThemeColors): string {
  switch (verdict) {
    case 'perfect':
      return colors.brand;
    case 'correct':
      return colors.success;
    case 'close':
      return colors.warning;
    case 'wrong':
      return colors.danger;
  }
}

/**
 * Barra de afinación de la corrección: una escala de -50 a +50 cents centrada
 * en la nota pedida, con la zona afinada (±25) marcada y una aguja en lo que
 * se cantó.
 *
 * La aguja sale del centro y se desliza hasta su lectura cuando la hoja ya
 * subió: un movimiento corto y direccional que "cuenta" cuánto se desvió.
 * Si se cantó otra nota, la aguja se queda en el borde y el rótulo de ese lado
 * se colorea para decir si fue más grave o más aguda.
 */
export function TuningGauge({ centsOff, verdict, targetLabel }: TuningGaugeProps) {
  const { colors } = useTheme();
  const reading = tuningGaugeReading(centsOff);
  const [width, setWidth] = useState(0);
  const progress = useSharedValue(0);

  useEffect(() => {
    progress.value = withDelay(
      motion.sheet,
      withTiming(1, { duration: motion.gauge, easing: Easing.out(Easing.cubic) }),
    );
  }, [progress]);

  const markerStyle = useAnimatedStyle(() => {
    const position = 0.5 + (reading.position - 0.5) * progress.value;
    return {
      opacity: width === 0 ? 0 : 1,
      transform: [{ translateX: position * width - controls.gaugeMarkerWidth / 2 }],
    };
  });

  const marker = markerColor(verdict, colors);
  const edge = (side: 'low' | 'high'): GaugeEdge => {
    if (reading.overflow === side) {
      return { text: side === 'low' ? '« más grave' : 'más aguda »', color: marker };
    }
    return { text: `${side === 'low' ? '−' : '+'}${GAUGE_RANGE_CENTS} cents` };
  };

  return (
    <GaugeScale
      low={edge('low')}
      high={edge('high')}
      targetLabel={targetLabel}
      accessibilityLabel={`Afinación: ${Math.round(centsOff)} cents respecto a ${targetLabel}`}
      onWidth={setWidth}
    >
      <Animated.View
        style={[
          gaugeMarkerStyle,
          { backgroundColor: marker, borderColor: colors.background },
          markerStyle,
        ]}
      />
    </GaugeScale>
  );
}
