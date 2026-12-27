import { Pressable, StyleSheet, Text, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

import { hapticPressIn } from '@/shared/haptics';
import { iconSizes, spacing, typography, useTheme } from '@/shared/theme';

interface CheckRowProps {
  label: string;
  /** Final del texto que, en vez de marcar la casilla, abre algo ("política de privacidad"). */
  link?: { readonly text: string; readonly onPress: () => void };
  checked: boolean;
  onChange: (checked: boolean) => void;
  /** Se intentó continuar sin marcarla. */
  hasError?: boolean;
}

/** Casilla con su texto: se marca tocando cualquiera de los dos. */
export function CheckRow({ label, link, checked, onChange, hasError = false }: CheckRowProps) {
  const { colors } = useTheme();
  const toggle = () => onChange(!checked);
  return (
    <View style={styles.row}>
      <Pressable
        accessibilityRole="checkbox"
        accessibilityState={{ checked }}
        accessibilityLabel={link === undefined ? label : `${label} ${link.text}`}
        hitSlop={spacing.sm}
        onPressIn={hapticPressIn}
        onPress={toggle}
      >
        <MaterialCommunityIcons
          name={checked ? 'checkbox-marked' : 'checkbox-blank-outline'}
          size={iconSizes.lg}
          color={checked ? colors.secondary : hasError ? colors.danger : colors.textSecondary}
        />
      </Pressable>
      <Text
        suppressHighlighting
        onPress={toggle}
        style={[styles.label, { color: hasError ? colors.dangerText : colors.textPrimary }]}
      >
        {label}
        {link !== undefined && (
          <>
            {' '}
            <Text
              suppressHighlighting
              accessibilityRole="link"
              onPress={link.onPress}
              style={{ color: colors.brandText }}
            >
              {link.text}
            </Text>
          </>
        )}
      </Text>
    </View>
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
