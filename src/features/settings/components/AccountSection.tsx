import { useState } from 'react';
import { StyleSheet, Text } from 'react-native';

import { useAccountStore } from '@/shared/account';
import { ConfirmDialog, PushButton, SectionCard } from '@/shared/design-system';
import { typography, useTheme } from '@/shared/theme';

import { signOut, uploadAndSignOut } from '../hooks/signOut';

/** La cuenta con la que se entró. Sin sesión no se muestra: se entra desde Perfil. */
export function AccountSection() {
  const { colors } = useTheme();
  const profile = useAccountStore((state) => state.profile);
  const [step, setStep] = useState<'idle' | 'asking' | 'uploading' | 'pending'>('idle');
  if (profile === null) return null;

  const close = async () => {
    setStep('uploading');
    setStep((await uploadAndSignOut()) === 'pending' ? 'pending' : 'idle');
  };

  return (
    <SectionCard icon="account-circle" title="Cuenta">
      <Text style={[styles.text, { color: colors.textSecondary }]}>
        {`${profile.username} · ${profile.email}`}
      </Text>
      <PushButton
        label={step === 'uploading' ? 'Subiendo tu progreso…' : 'Cerrar sesión'}
        disabled={step === 'uploading'}
        icon="logout"
        iconPlacement="start"
        variant="selectable"
        fullWidth
        yieldsToScroll
        onPress={() => setStep('asking')}
      />
      <ConfirmDialog
        visible={step === 'asking'}
        title="¿Cerrar sesión?"
        message="Antes subiremos tu progreso a la cuenta, y volverá cuando entres de nuevo. Mientras tanto, la app muestra solo lo que hagas sin cuenta."
        confirmLabel="Cerrar"
        cancelLabel="Quedarme"
        onConfirm={() => void close()}
        onCancel={() => setStep('idle')}
      />
      <ConfirmDialog
        visible={step === 'pending'}
        title="Hay progreso sin subir"
        message="No se pudo subir todo; quizá no hay internet. Si cierras igual, se queda en este dispositivo y subirá cuando vuelvas a entrar con esta cuenta."
        confirmLabel="Cerrar igual"
        cancelLabel="Quedarme"
        onConfirm={() => {
          setStep('idle');
          void signOut();
        }}
        onCancel={() => setStep('idle')}
      />
    </SectionCard>
  );
}

const styles = StyleSheet.create({
  text: {
    ...typography.subtitle,
  },
});
