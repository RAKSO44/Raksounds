import { StyleSheet, Text, View } from 'react-native';

import { PushButton } from '@/shared/design-system';
import { spacing, typography, useTheme } from '@/shared/theme';

interface BarPlayerProps {
  playing: boolean;
  disabled: boolean;
  /** Lo que se lee junto al botón. */
  hint: string;
  onPlay: () => void;
  onStop: () => void;
}

/** Reproducir (o detener) la barra que se está llenando, con su texto al lado. */
export function BarPlayer({ playing, disabled, hint, onPlay, onStop }: BarPlayerProps) {
  const { colors } = useTheme();
  return (
    <View style={styles.player}>
      <PushButton
        variant="solid"
        size="compact"
        icon={playing ? 'pause' : 'play'}
        accessibilityLabel={playing ? 'Detener' : 'Escuchar la barra'}
        disabled={disabled}
        onPress={playing ? onStop : onPlay}
      />
      <Text style={[styles.hint, { color: colors.textSecondary }]}>{hint}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  player: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  hint: {
    ...typography.chip,
    flex: 1,
    flexShrink: 0,
  },
});
