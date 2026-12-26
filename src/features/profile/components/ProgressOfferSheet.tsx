import { StyleSheet, Text, View } from 'react-native';

import { BottomSheet, ProfileIcon, XpMedal } from '@/shared/design-system';
import { controls, radii, spacing, typography, useTheme } from '@/shared/theme';

import type { ProgressOffer } from '../hooks/useProgressOffer';

/** Al entrar en una cuenta: qué hacer con lo practicado sin ella. */
export function ProgressOfferSheet({ xp, username, onAdd, onClose }: ProgressOffer) {
  const { colors } = useTheme();
  return (
    <BottomSheet
      required
      icon={<XpMedal size={controls.sheetIconSize} />}
      title="¿Añadir tu progreso?"
      subtitle={xp > 0 ? `Ganaste ${xp} XP sin cuenta.` : 'Practicaste sin cuenta.'}
      dismissLabel="Ahora no"
      // Baja el panel antes de añadir: no abre otra pantalla que lo tape.
      action={{ label: 'Añadir', tone: 'secondary', opensPanel: true, onPress: onAdd }}
      onClose={onClose}
    >
      <View style={[styles.account, { backgroundColor: colors.surface }]}>
        <ProfileIcon size={controls.sheetIconSize} />
        <View style={styles.texts}>
          <Text style={[styles.label, { color: colors.textSecondary }]}>Pasará a la cuenta</Text>
          <Text style={[styles.username, { color: colors.brandText }]}>{username}</Text>
        </View>
      </View>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  account: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radii.lg,
  },
  texts: {
    flex: 1,
  },
  label: {
    ...typography.subtitle,
    flexShrink: 0,
  },
  username: {
    ...typography.headerTitle,
    flexShrink: 0,
  },
});
