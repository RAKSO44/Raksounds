import { useState } from 'react';
import { StyleSheet, Text } from 'react-native';

import { useAccountStore } from '@/shared/account';
import { ConfirmDialog, PushButton, SectionCard } from '@/shared/design-system';
import { typography, useTheme } from '@/shared/theme';

import { signOut } from '../hooks/signOut';

/** La cuenta con la que se entró. Sin sesión no se muestra: se entra desde Perfil. */
export function AccountSection() {
  const { colors } = useTheme();
  const profile = useAccountStore((state) => state.profile);
  const [asking, setAsking] = useState(false);
  if (profile === null) return null;

  return (
    <SectionCard icon="account-circle" title="Cuenta">
      <Text style={[styles.text, { color: colors.textSecondary }]}>
        {`@${profile.username} · ${profile.email}`}
      </Text>
      <PushButton
        label="Cerrar sesión"
        icon="logout"
        iconPlacement="start"
        variant="selectable"
        fullWidth
        yieldsToScroll
        onPress={() => setAsking(true)}
      />
      <ConfirmDialog
        visible={asking}
        title="¿Cerrar sesión?"
        message="Lo que practicaste sigue guardado en este dispositivo. Puedes volver a entrar cuando quieras."
        confirmLabel="Cerrar"
        cancelLabel="Quedarme"
        onConfirm={() => {
          setAsking(false);
          void signOut();
        }}
        onCancel={() => setAsking(false)}
      />
    </SectionCard>
  );
}

const styles = StyleSheet.create({
  text: {
    ...typography.subtitle,
  },
});
