import { useCallback } from 'react';

import { ConfirmDialog } from '@/shared/design-system';
import { openAppSettings } from '@/shared/navigation';

interface MicPermissionDialogProps {
  visible: boolean;
  onClose: () => void;
}

/**
 * Aviso de que falta el permiso del micrófono, con un atajo a los ajustes de
 * la app (cuando el sistema ya no vuelve a preguntar, es la única salida). Es
 * el mismo al elegir un ejercicio de entonación y al pulsar el micrófono.
 * Donde no se pueden abrir esos ajustes (web) solo explica dónde activarlo.
 */
export function MicPermissionDialog({ visible, onClose }: MicPermissionDialogProps) {
  const openSettings = useCallback(() => {
    onClose();
    openAppSettings?.();
  }, [onClose]);

  if (openAppSettings === null) {
    return (
      <ConfirmDialog
        visible={visible}
        title="Activa el micrófono"
        message="Raksound necesita el micrófono para escucharte cantar. Actívalo en los permisos de esta página, junto a la dirección en el navegador, y vuelve a intentarlo."
        confirmLabel="Entendido"
        confirmTone="secondary"
        onConfirm={onClose}
        onCancel={onClose}
      />
    );
  }

  return (
    <ConfirmDialog
      visible={visible}
      title="Activa el micrófono"
      message="Raksound necesita el micrófono para escucharte cantar. Actívalo en los permisos de la app y vuelve a intentarlo."
      confirmLabel="Activar"
      confirmTone="secondary"
      cancelLabel="Ahora no"
      onConfirm={openSettings}
      onCancel={onClose}
    />
  );
}
