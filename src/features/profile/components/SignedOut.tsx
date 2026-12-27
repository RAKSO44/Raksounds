import { StyleSheet, Text, View } from 'react-native';

import { useAccountStore } from '@/shared/account';
import { ProfileIcon, PushButton, TextLink } from '@/shared/design-system';
import { useScreenRouter } from '@/shared/navigation';
import { controls, spacing, typography, useTheme } from '@/shared/theme';

import { AccountBenefits } from './AccountBenefits';

/** Perfil sin sesión: qué se gana con la cuenta y cómo entrar. */
export function SignedOut() {
  const { colors } = useTheme();
  const router = useScreenRouter();
  const pendingEmail = useAccountStore((state) => state.pendingEmail);
  return (
    <View style={styles.root}>
      <View style={styles.hero}>
        <ProfileIcon size={controls.profileIconSize} />
        <Text style={[styles.title, { color: colors.textPrimary }]}>Tu avance, contigo</Text>
      </View>
      <AccountBenefits />
      <View style={styles.actions}>
        {pendingEmail !== null && (
          <PushButton
            tone="secondary"
            label="Escribir mi código"
            sublabel={pendingEmail}
            size="compact"
            fullWidth
            yieldsToScroll
            onPress={() => router.push('/account/confirm')}
          />
        )}
        <PushButton
          label="Iniciar sesión"
          labelStyle={typography.note}
          fullWidth
          yieldsToScroll
          onPress={() => router.push('/account/sign-in')}
        />
        <View style={styles.links}>
          <TextLink label="Crear cuenta" onPress={() => router.push('/account/sign-up')} />
          <TextLink label="Olvidé mi contraseña" onPress={() => router.push('/account/recover')} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  // Centrado en el alto libre; si no cabe, la pantalla se desplaza.
  root: {
    flexGrow: 1,
    justifyContent: 'center',
    gap: spacing.lg,
  },
  hero: {
    alignItems: 'center',
    gap: spacing.md,
  },
  title: {
    ...typography.title,
    textAlign: 'center',
  },
  actions: {
    gap: spacing.sm,
  },
  links: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    columnGap: spacing.sm,
  },
});
