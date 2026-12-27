import { Platform, StyleSheet, Text, View } from 'react-native';

import { controls, elevation, radii, spacing, typography, useTheme } from '@/shared/theme';

interface NumberHeadingProps {
  number: number;
  title: string;
}

/** Título de una parte numerada, con su número en una ficha morada con labio. */
export function NumberHeading({ number, title }: NumberHeadingProps) {
  const { colors } = useTheme();
  return (
    <View
      accessible
      accessibilityRole="header"
      accessibilityLabel={`${number}. ${title}`}
      style={styles.row}
    >
      <View style={[styles.lip, { backgroundColor: colors.brandShadow }]}>
        <View style={[styles.face, { backgroundColor: colors.brand }]}>
          <Text style={[styles.number, { color: colors.textOnBrand }]}>{number}</Text>
        </View>
      </View>
      <Text style={[styles.title, { color: colors.textPrimary }]}>{title}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  lip: {
    paddingBottom: elevation.badgeLip,
    borderRadius: radii.md,
  },
  face: {
    minWidth: controls.numberBadgeSize,
    height: controls.numberBadgeSize,
    borderRadius: radii.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  number: {
    ...typography.question,
    top: Platform.OS === 'android' ? controls.androidTextDrop : 0,
  },
  title: {
    ...typography.note,
    flex: 1,
  },
});
