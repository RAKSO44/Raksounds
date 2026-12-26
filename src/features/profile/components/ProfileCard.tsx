import { StyleSheet, Text, View } from 'react-native';

import { INSTRUMENTS, Profile } from '@/domain/account';
import { ProfileIcon } from '@/shared/design-system';
import { borders, controls, radii, spacing, typography, useTheme } from '@/shared/theme';

export function ProfileCard({ profile }: { profile: Profile }) {
  const { colors } = useTheme();
  const fullName = `${profile.firstName} ${profile.lastName}`.trim();
  const instruments = INSTRUMENTS.filter(({ code }) => profile.instruments.includes(code));
  return (
    <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <ProfileIcon size={controls.profileIconSize} />
      {fullName !== '' && (
        <Text style={[styles.name, { color: colors.textPrimary }]}>{fullName}</Text>
      )}
      <Text style={[styles.username, { color: colors.brandText }]}>{`@${profile.username}`}</Text>
      <Text style={[styles.detail, { color: colors.textSecondary }]}>{profile.email}</Text>
      {instruments.length > 0 && (
        <Text style={[styles.detail, { color: colors.textPrimary }]}>
          {instruments.map(({ name }) => name).join(' · ')}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    alignItems: 'center',
    gap: spacing.xs,
    padding: spacing.lg,
    borderRadius: radii.lg,
    borderWidth: borders.regular,
  },
  name: {
    ...typography.title,
    textAlign: 'center',
  },
  username: {
    ...typography.note,
    textAlign: 'center',
  },
  detail: {
    ...typography.subtitle,
    textAlign: 'center',
  },
});
