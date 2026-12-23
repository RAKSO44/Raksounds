import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { SharedValue, useAnimatedStyle } from 'react-native-reanimated';

import { GAUGE_RANGE_CENTS } from '@/domain/singing';
import { controls, radii, spacing, useTheme } from '@/shared/theme';

import { gaugeMarkerStyle, GaugeScale } from './GaugeScale';

interface LiveTuningGaugeProps {
  position: SharedValue<number>;
  held: SharedValue<number>;
  /** La voz está ahora en la zona afinada. */
  inTune: boolean;
  targetLabel: string;
}

/**
 * La barra de afinación en vivo, como un afinador: la aguja sigue a la voz y,
 * debajo, una barra se llena mientras la nota se mantiene afinada.
 */
export function LiveTuningGauge({ position, held, inTune, targetLabel }: LiveTuningGaugeProps) {
  const { colors } = useTheme();
  const [width, setWidth] = useState(0);

  const markerStyle = useAnimatedStyle(() => ({
    opacity: width === 0 ? 0 : 1,
    transform: [{ translateX: position.value * width - controls.gaugeMarkerWidth / 2 }],
  }));
  const holdStyle = useAnimatedStyle(() => ({ width: `${held.value * 100}%` }));

  return (
    <View style={styles.container}>
      <GaugeScale
        low={{ text: `−${GAUGE_RANGE_CENTS} cents` }}
        high={{ text: `+${GAUGE_RANGE_CENTS} cents` }}
        targetLabel={targetLabel}
        accessibilityLabel={`Afinador en vivo de ${targetLabel}`}
        onWidth={setWidth}
      >
        <Animated.View
          style={[
            gaugeMarkerStyle,
            {
              backgroundColor: inTune ? colors.successShadow : colors.warning,
              borderColor: colors.background,
            },
            markerStyle,
          ]}
        />
      </GaugeScale>
      <View style={[styles.hold, { backgroundColor: colors.progressTrack }]}>
        <Animated.View style={[styles.holdFill, { backgroundColor: colors.success }, holdStyle]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.md,
  },
  hold: {
    height: controls.progressBarHeight,
    borderRadius: radii.pill,
    overflow: 'hidden',
  },
  holdFill: {
    height: '100%',
    borderRadius: radii.pill,
  },
});
