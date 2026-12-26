import { Pressable, StyleSheet, Text } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

import { hapticPressIn } from '@/shared/haptics';
import { iconSizes, spacing, typography, useTheme } from '@/shared/theme';

interface CheckRowProps {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  /** Se intentó continuar sin marcarla. */
  hasError?: boolean;
}

/** Casilla con su texto: se marca tocando cualquiera de los dos. */
export function CheckRow({ label, checked, onChange, hasError = false }: CheckRowProps) {
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked }}
      accessibilityLabel={label}
      onPressIn={hapticPressIn}
      onPress={() => onChange(!checked)}
      style={styles.row}
    >
      <MaterialCommunityIcons
        name={checked ? 'checkbox-marked' : 'checkbox-blank-outline'}
        size={iconSizes.lg}
        color={checked ? colors.secondary : hasError ? colors.danger : colors.textSecondary}
      />
      <Text style={[styles.label, { color: hasError ? colors.dangerText : colors.textPrimary }]}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.sm,
  },
  label: {
    ...typography.chip,
    flex: 1,
  },
});
