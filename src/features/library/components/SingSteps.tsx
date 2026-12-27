import { ComponentProps, Fragment } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

import { borders, controls, iconSizes, radii, spacing, typography, useTheme } from '@/shared/theme';

const STEPS: readonly {
  icon: ComponentProps<typeof MaterialCommunityIcons>['name'];
  label: string;
}[] = [
  { icon: 'gesture-tap', label: 'Toca' },
  { icon: 'ear-hearing', label: 'Escucha' },
  { icon: 'microphone', label: 'Canta' },
];

/** Toca → escucha → canta: cómo se practica una escala. */
export function SingSteps() {
  const { colors } = useTheme();
  return (
    <View style={styles.row}>
      {STEPS.map(({ icon, label }, index) => (
        <Fragment key={label}>
          {index > 0 && (
            <MaterialCommunityIcons
              name="chevron-right"
              size={iconSizes.lg}
              color={colors.textSecondary}
              style={styles.arrow}
            />
          )}
          <View style={styles.step}>
            <View
              style={[
                styles.disc,
                { backgroundColor: colors.secondaryTint, borderColor: colors.secondary },
              ]}
            >
              <MaterialCommunityIcons
                name={icon}
                size={iconSizes.xl}
                color={colors.secondaryText}
              />
            </View>
            <Text style={[styles.label, { color: colors.textPrimary }]}>{label}</Text>
          </View>
        </Fragment>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  step: {
    alignItems: 'center',
    gap: spacing.xs,
  },
  disc: {
    width: controls.moduleNodeSize,
    height: controls.moduleNodeSize,
    borderRadius: radii.pill,
    borderWidth: borders.regular,
    alignItems: 'center',
    justifyContent: 'center',
  },
  // A la altura del centro de los discos, no de los discos con su nombre.
  arrow: {
    marginTop: (controls.moduleNodeSize - iconSizes.lg) / 2,
  },
  label: {
    ...typography.chip,
  },
});
