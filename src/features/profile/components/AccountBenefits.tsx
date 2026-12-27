import { Fragment } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { HeadphonesIcon, MapIcon, StatsIcon, XpMedal } from '@/shared/design-system';
import { borders, controls, radii, spacing, typography, useTheme } from '@/shared/theme';

const BENEFITS = [
  { Icon: XpMedal, text: 'Conserva tu experiencia' },
  { Icon: MapIcon, text: 'Sigue tu ruta donde la dejaste' },
  { Icon: HeadphonesIcon, text: 'Practica en otro dispositivo' },
  { Icon: StatsIcon, text: 'Mira tu actividad y estadísticas' },
] as const;

/** Lo que se gana al entrar con una cuenta. */
export function AccountBenefits() {
  const { colors } = useTheme();
  return (
    <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      {BENEFITS.map(({ Icon, text }, index) => (
        <Fragment key={text}>
          {index > 0 && <View style={[styles.divider, { backgroundColor: colors.border }]} />}
          <View style={styles.row}>
            <Icon size={controls.appIconSize} />
            <Text style={[styles.text, { color: colors.textPrimary }]}>{text}</Text>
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
    gap: spacing.md,
    padding: spacing.md,
  },
  text: {
    ...typography.chip,
    flex: 1,
  },
});
