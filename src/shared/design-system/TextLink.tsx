import { Pressable, StyleSheet, Text } from 'react-native';

import { hapticPressIn } from '@/shared/haptics';
import { spacing, typography, useTheme } from '@/shared/theme';

interface TextLinkProps {
  label: string;
  onPress: () => void;
}

/** Acción de texto, sin relieve: el nivel por debajo de un `PushButton`. */
export function TextLink({ label, onPress }: TextLinkProps) {
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPressIn={hapticPressIn}
      onPress={onPress}
      style={styles.link}
    >
      <Text style={[styles.label, { color: colors.brandText }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  // El aire de alrededor también se toca: el texto solo sería un blanco pequeño.
  link: {
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.sm,
  },
  label: {
    ...typography.chip,
    textAlign: 'center',
  },
});
