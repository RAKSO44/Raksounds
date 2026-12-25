import { LayoutChangeEvent, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { spacing, typography, useTheme } from '@/shared/theme';

import { PushButton, PushButtonTone } from './PushButton';

/**
 * Una segunda acción, encima de la principal y con su misma forma, pero
 * neutra (cara de superficie con borde), como el "Revisar lección" de
 * Duolingo junto a "Continuar": se ve, pero no compite con la principal.
 */
export interface SecondaryAction {
  label: string;
  /**
   * A color entero con este tono, en vez de neutra. Para cuando flota sobre
   * la hoja de corrección: ahí una cara neutra se pierde (blanca) o parece
   * apagada (en oscuro).
   */
  tone?: PushButtonTone;
  disabled?: boolean;
  accessibilityLabel?: string;
  onPress: () => void;
}

/** "Repasar 3 fallos", sobre el "Continuar" de un resultado; nada si no los hubo. */
export function reviewAction(failedCount: number, onPress: () => void): SecondaryAction[] {
  if (failedCount === 0) return [];
  const label = failedCount === 1 ? 'Repasar 1 fallo' : `Repasar ${failedCount} fallos`;
  return [{ label, onPress }];
}

interface BottomActionBarProps {
  label: string;
  /**
   * Acciones adicionales sobre la principal (p. ej. "Repasar fallos"). Si
   * son varias comparten fila, a partes iguales: sus textos deben ser cortos.
   */
  secondary?: readonly SecondaryAction[];
  disabled?: boolean;
  onPress: () => void;
  /**
   * La hoja de corrección está detrás: sin borde, el botón queda flotando sobre
   * el color de la hoja.
   */
  transparent?: boolean;
  /** Alto medido de la barra, para reservarle sitio a lo que quede debajo. */
  onHeight?: (height: number) => void;
}

/**
 * Barra fija inferior con la acción principal, como el "Continuar" de una
 * lección de Duolingo: separada del contenido por un borde, siempre a la vista
 * y respetando el inset del sistema.
 *
 * El botón es SIEMPRE el mismo (mismo color, misma forma): entre "Confirmar" y
 * "Continuar" solo cambia el texto. Al habilitarse NO hace nada: no crece ni
 * rebota — habilitarse ya se ve por el cambio de color.
 *
 * La barra NUNCA pinta fondo (detrás solo está el de la pantalla): la hoja de
 * corrección llega hasta el borde inferior y el botón flota encima. Si lo
 * pintara al bajar la hoja, taparía de golpe su mitad inferior mientras la otra
 * aún se desliza. Con la hoja arriba (`transparent`) solo se va el borde.
 */
export function BottomActionBar({
  label,
  secondary = [],
  disabled = false,
  transparent = false,
  onPress,
  onHeight,
}: BottomActionBarProps) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();

  const handleLayout = (event: LayoutChangeEvent) => {
    onHeight?.(event.nativeEvent.layout.height);
  };

  return (
    <View
      onLayout={onHeight == null ? undefined : handleLayout}
      style={[
        styles.bar,
        { paddingBottom: insets.bottom + spacing.md },
        !transparent && { borderTopColor: colors.border },
      ]}
    >
      {secondary.length > 0 && (
        <View style={styles.secondaryRow}>
          {secondary.map((action, index) => (
            <PushButton
              key={index}
              variant={action.tone === undefined ? 'selectable' : 'solid'}
              tone={action.tone}
              size="compact"
              label={action.label}
              labelStyle={secondary.length > 1 ? typography.note : typography.headerTitle}
              disabled={action.disabled}
              accessibilityLabel={action.accessibilityLabel}
              style={styles.secondaryAction}
              onPress={action.onPress}
            />
          ))}
        </View>
      )}
      <PushButton
        variant="solid"
        tone="secondary"
        size="compact"
        label={label}
        labelStyle={typography.headerTitle}
        fullWidth
        disabled={disabled}
        onPress={onPress}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    // Por encima de la hoja de corrección, que se desliza justo detrás.
    zIndex: 2,
    borderTopWidth: 2,
    borderTopColor: 'transparent',
    padding: spacing.md,
    gap: spacing.sm,
  },
  secondaryRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  secondaryAction: {
    flex: 1,
  },
});
