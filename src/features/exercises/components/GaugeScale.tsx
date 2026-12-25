import { ReactNode } from 'react';
import { LayoutChangeEvent, StyleSheet, Text, View } from 'react-native';

import { GAUGE_IN_TUNE_ZONE } from '@/domain/singing';
import { borders, controls, radii, spacing, typography, useTheme } from '@/shared/theme';

export interface GaugeEdge {
  text: string;
  /** Solo si el rótulo debe destacar (la voz se salió por ese lado). */
  color?: string;
}

interface GaugeScaleProps {
  low: GaugeEdge;
  high: GaugeEdge;
  /** Nota pedida, ya formateada: es el centro de la escala. */
  targetLabel: string;
  accessibilityLabel: string;
  onWidth: (width: number) => void;
  /** La aguja. */
  children: ReactNode;
}

/**
 * La escala de afinación (canal, zona afinada, centro y rótulos) sin su aguja:
 * la comparten la lectura de una toma y la aguja en vivo del reintento.
 */
export function GaugeScale({
  low,
  high,
  targetLabel,
  accessibilityLabel,
  onWidth,
  children,
}: GaugeScaleProps) {
  const { colors } = useTheme();
  const [zoneStart, zoneEnd] = GAUGE_IN_TUNE_ZONE;

  return (
    <View style={styles.container} accessible accessibilityLabel={accessibilityLabel}>
      <View
        style={styles.meter}
        onLayout={(event: LayoutChangeEvent) => onWidth(event.nativeEvent.layout.width)}
      >
        <View style={[styles.track, { backgroundColor: colors.progressTrack }]}>
          <View
            style={[
              styles.zone,
              {
                backgroundColor: colors.success,
                left: `${zoneStart * 100}%`,
                width: `${(zoneEnd - zoneStart) * 100}%`,
              },
            ]}
          />
        </View>
        <View style={[styles.centerTick, { backgroundColor: colors.successShadow }]} />
        {children}
      </View>

      <View style={styles.labels}>
        <Text style={[styles.edge, { color: low.color ?? colors.textSecondary }]}>{low.text}</Text>
        <Text style={[styles.target, { color: colors.textPrimary }]}>{targetLabel}</Text>
        <Text style={[styles.edge, styles.edgeHigh, { color: high.color ?? colors.textSecondary }]}>
          {high.text}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.xs,
  },
  meter: {
    height: controls.gaugeMarkerHeight,
    justifyContent: 'center',
  },
  track: {
    height: controls.gaugeTrackHeight,
    borderRadius: radii.pill,
    overflow: 'hidden',
  },
  zone: {
    position: 'absolute',
    top: 0,
    bottom: 0,
  },
  centerTick: {
    position: 'absolute',
    left: '50%',
    width: controls.gaugeTickWidth,
    height: controls.gaugeTrackHeight,
    marginLeft: -controls.gaugeTickWidth / 2,
  },
  labels: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  edge: {
    ...typography.caption,
    flex: 1,
  },
  edgeHigh: {
    textAlign: 'right',
  },
  target: {
    ...typography.chip,
    flexShrink: 0,
    textAlign: 'center',
  },
});

/** La aguja, común a las dos barras (el color y la posición los pone cada una). */
export const gaugeMarkerStyle = StyleSheet.create({
  marker: {
    position: 'absolute',
    left: 0,
    top: 0,
    width: controls.gaugeMarkerWidth,
    height: controls.gaugeMarkerHeight,
    borderRadius: radii.pill,
    borderWidth: borders.thin,
  },
}).marker;
