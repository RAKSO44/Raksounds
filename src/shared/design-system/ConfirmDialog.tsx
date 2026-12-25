import { useCallback } from 'react';
import { Modal, StyleSheet, Text, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

// Por archivo y no por el barrel: `shared/navigation` usa este componente.
// eslint-disable-next-line no-restricted-imports -- el barrel de navigation importa ConfirmDialog: sería un ciclo
import { useHardwareBack } from '@/shared/navigation/useHardwareBack';
import { controls, radii, spacing, typography, useTheme } from '@/shared/theme';

import { PushButton, PushButtonTone } from './PushButton';

interface ConfirmDialogProps {
  visible: boolean;
  title: string;
  message: string;
  /** Texto del botón que confirma la acción (el destructivo). */
  confirmLabel: string;
  /**
   * Color del botón de confirmar. Rojo por defecto (acción que se pierde);
   * otro tono cuando confirmar no destruye nada (p. ej. abrir ajustes).
   */
  confirmTone?: PushButtonTone;
  /**
   * Texto del botón de quedarse. Sin él, el diálogo es solo un aviso con un
   * único botón (p. ej. "Próximamente").
   */
  cancelLabel?: string;
  onConfirm: () => void;
  /** Cancelar o pedir cerrar el diálogo (backdrop, botón atrás del sistema). */
  onCancel: () => void;
  /**
   * "Atrás" del sistema, cuando el botón neutro hace algo más que cerrar (p.
   * ej. ir a otra pantalla). Por defecto, lo mismo que `onCancel`.
   */
  onDismiss?: () => void;
}

/**
 * Diálogo de confirmación para una acción que se pierde si se hace sin querer
 * (abandonar una ronda a medias). Va sobre el `Modal` nativo para que se dibuje
 * por encima de cualquier pantalla, y su botón atrás del sistema equivale a
 * cancelar: volver a pulsar "atrás" devuelve al usuario a donde estaba.
 *
 * Los dos botones son del design system: el destructivo a color entero (rojo) y
 * el de quedarse como selector neutro, para que la opción segura no compita.
 */
export function ConfirmDialog({
  visible,
  title,
  message,
  confirmLabel,
  confirmTone = 'danger',
  cancelLabel,
  onConfirm,
  onCancel,
  onDismiss = onCancel,
}: ConfirmDialogProps) {
  const { colors } = useTheme();
  // En Android el "atrás" ya llega por `onRequestClose`; en web, por aquí.
  useHardwareBack(
    useCallback(() => {
      onDismiss();
      return true;
    }, [onDismiss]),
    visible,
  );

  return (
    <Modal
      visible={visible}
      transparent
      statusBarTranslucent
      animationType="fade"
      onRequestClose={onDismiss}
    >
      {/* El Modal se dibuja en su propia ventana nativa, fuera del árbol de la
          app: los gestos de `PushButton` necesitan aquí su propia raíz. */}
      <GestureHandlerRootView style={[styles.backdrop, { backgroundColor: colors.scrim }]}>
        <View style={[styles.card, { backgroundColor: colors.surface }]}>
          <Text style={[styles.title, { color: colors.textPrimary }]}>{title}</Text>
          <Text style={[styles.message, { color: colors.textSecondary }]}>{message}</Text>

          <View style={styles.actions}>
            {cancelLabel != null && (
              <PushButton
                variant="selectable"
                label={cancelLabel}
                style={styles.action}
                size="compact"
                onPress={onCancel}
              />
            )}
            <PushButton
              variant="solid"
              tone={confirmTone}
              label={confirmLabel}
              style={styles.action}
              size="compact"
              onPress={onConfirm}
            />
          </View>
        </View>
      </GestureHandlerRootView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.lg,
  },
  card: {
    // En pantallas anchas, el mismo tope que la columna de la ruta.
    width: '100%',
    maxWidth: controls.pathMaxWidth,
    gap: spacing.sm,
    padding: spacing.lg,
    borderRadius: radii.lg,
  },
  title: {
    ...typography.headerTitle,
  },
  message: {
    ...typography.subtitle,
  },
  action: {
    flex: 1,
  },
  actions: {
    flexDirection: 'row',
    gap: spacing.md,
    paddingTop: spacing.sm,
  },
});
