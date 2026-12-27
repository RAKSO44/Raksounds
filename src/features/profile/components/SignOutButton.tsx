import { ConfirmDialog, PushButton } from '@/shared/design-system';

import type { useSignOut } from '../hooks/useSignOut';

interface SignOutButtonProps {
  signOut: ReturnType<typeof useSignOut>;
  disabled: boolean;
}

/** Cerrar sesión, con su confirmación y el aviso de progreso sin subir. */
export function SignOutButton({ signOut, disabled }: SignOutButtonProps) {
  const { step, ask, cancel, confirm, leaveAnyway } = signOut;
  return (
    <>
      <PushButton
        tone="danger"
        label="Cerrar sesión"
        busy={step === 'uploading'}
        busyLabel="Guardando tu progreso"
        disabled={disabled}
        fullWidth
        yieldsToScroll
        onPress={ask}
      />
      <ConfirmDialog
        visible={step === 'asking'}
        title="¿Cerrar sesión?"
        message="Tu progreso se guardará en tu cuenta."
        confirmLabel="Cerrar"
        cancelLabel="Quedarme"
        onConfirm={() => void confirm()}
        onCancel={cancel}
      />
      <ConfirmDialog
        visible={step === 'pending'}
        title="Hay progreso sin subir"
        message="Se queda en este dispositivo y subirá cuando vuelvas a entrar."
        confirmLabel="Cerrar igual"
        cancelLabel="Quedarme"
        onConfirm={leaveAnyway}
        onCancel={cancel}
      />
    </>
  );
}
