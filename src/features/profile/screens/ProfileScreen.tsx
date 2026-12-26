import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { Header, ProfileIcon, PushButton } from '@/shared/design-system';
import { useAccountStore } from '@/shared/account';
import { useScreenRouter, useSettingsAction } from '@/shared/navigation';
import { controls, spacing, typography, useTheme } from '@/shared/theme';

import { ProfileCard, ProgressOfferSheet } from '../components';
import { useProfile } from '../hooks/useAccount';
import { useProgressOffer } from '../hooks/useProgressOffer';

export function ProfileScreen() {
  const { colors } = useTheme();
  const router = useScreenRouter();
  const settings = useSettingsAction();
  const profile = useProfile();
  const offer = useProgressOffer();
  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <Header icon={<ProfileIcon />} title="Perfil" action={settings} />
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {profile === null ? (
          <SignedOut />
        ) : (
          <>
            <ProfileCard profile={profile} />
            <PushButton
              variant="selectable"
              label="Editar perfil"
              icon="pencil"
              iconPlacement="start"
              fullWidth
              yieldsToScroll
              onPress={() => router.push('/account/edit')}
            />
          </>
        )}
      </ScrollView>
      {offer !== null && <ProgressOfferSheet {...offer} />}
    </View>
  );
}

function SignedOut() {
  const { colors } = useTheme();
  const router = useScreenRouter();
  const pendingEmail = useAccountStore((state) => state.pendingEmail);
  return (
    <>
      <View style={styles.hero}>
        <ProfileIcon size={controls.profileIconSize} />
        <Text style={[styles.title, { color: colors.textPrimary }]}>Tu cuenta de Raksound</Text>
        <Text style={[styles.text, { color: colors.textSecondary }]}>
          Es opcional: puedes seguir practicando sin ella y sin internet.
        </Text>
      </View>
      {pendingEmail !== null && (
        <PushButton
          tone="secondary"
          label="Escribir mi código"
          sublabel={pendingEmail}
          fullWidth
          yieldsToScroll
          onPress={() => router.push('/account/confirm')}
        />
      )}
      <PushButton
        label="Crear cuenta"
        fullWidth
        yieldsToScroll
        onPress={() => router.push('/account/sign-up')}
      />
      <PushButton
        variant="selectable"
        label="Iniciar sesión"
        fullWidth
        yieldsToScroll
        onPress={() => router.push('/account/sign-in')}
      />
      <PushButton
        variant="selectable"
        label="Olvidé mi contraseña"
        fullWidth
        yieldsToScroll
        onPress={() => router.push('/account/recover')}
      />
    </>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  content: {
    width: '100%',
    maxWidth: controls.pathMaxWidth,
    alignSelf: 'center',
    padding: spacing.lg,
    gap: spacing.md,
  },
  hero: {
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.lg,
  },
  title: {
    ...typography.title,
    textAlign: 'center',
  },
  text: {
    ...typography.body,
    textAlign: 'center',
  },
});
