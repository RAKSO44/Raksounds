import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { Header, ProfileIcon } from '@/shared/design-system';
import { useScreenRouter, useSettingsAction } from '@/shared/navigation';
import { controls, spacing, useTheme } from '@/shared/theme';

import { ProfileCard, ProgressOfferSheet, SignedOut, SignInTip } from '../components';
import { useProfile } from '../hooks/useAccount';
import { useProgressOffer } from '../hooks/useProgressOffer';

export function ProfileScreen() {
  const { colors } = useTheme();
  const router = useScreenRouter();
  const settings = useSettingsAction();
  const profile = useProfile();
  const offer = useProgressOffer();
  const [tipOpen, setTipOpen] = useState(false);
  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <Header
        icon={<ProfileIcon />}
        title={profile === null ? 'Perfil' : profile.firstName || 'Mi perfil'}
        titleAction={
          profile === null
            ? { accessibilityLabel: 'Perfil', onPress: () => setTipOpen((open) => !open) }
            : { accessibilityLabel: 'Editar perfil', onPress: () => router.push('/account/edit') }
        }
        action={settings}
      />
      <View style={styles.root} onTouchStart={() => setTipOpen(false)}>
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          {profile === null ? <SignedOut /> : <ProfileCard profile={profile} />}
        </ScrollView>
        {profile === null && tipOpen && <SignInTip onClose={() => setTipOpen(false)} />}
      </View>
      {offer !== null && <ProgressOfferSheet {...offer} />}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    width: '100%',
    maxWidth: controls.pathMaxWidth,
    alignSelf: 'center',
    padding: spacing.lg,
    gap: spacing.md,
  },
});
