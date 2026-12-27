import { ComponentProps, Fragment } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

import { ToggleSwitch } from '@/shared/design-system';
import { borders, iconSizes, radii, spacing, typography, useTheme } from '@/shared/theme';

export interface SettingRow {
  icon: ComponentProps<typeof MaterialCommunityIcons>['name'];
  title: string;
  value: boolean;
  onChange: (value: boolean) => void;
}

/** Los ajustes de encender y apagar, juntos en una sola tarjeta. */
export function SettingRows({ rows }: { rows: readonly SettingRow[] }) {
  const { colors } = useTheme();
  return (
    <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      {rows.map(({ icon, title, value, onChange }, index) => (
        <Fragment key={title}>
          {index > 0 && <View style={[styles.divider, { backgroundColor: colors.border }]} />}
          <View style={styles.row}>
            <MaterialCommunityIcons name={icon} size={iconSizes.md} color={colors.textPrimary} />
            <Text style={[styles.title, { color: colors.textPrimary }]}>{title}</Text>
            <ToggleSwitch accessibilityLabel={title} value={value} onValueChange={onChange} />
          </View>
        </Fragment>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radii.lg,
    borderWidth: borders.regular,
  },
  divider: {
    height: borders.regular,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.md,
  },
  title: {
    ...typography.note,
    flex: 1,
  },
});
