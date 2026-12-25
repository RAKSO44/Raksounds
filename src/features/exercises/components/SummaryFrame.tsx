import { ReactNode, useCallback } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { parsePositions } from '@/domain/review';
import { BottomActionBar, Header } from '@/shared/design-system';
import { useBackAction, useScreenRouter } from '@/shared/navigation';
import { reviewAction } from '@/shared/round';
import { spacing, useTheme } from '@/shared/theme';

interface SummaryFrameProps {
  title: string;
  /** Las posiciones falladas, como llegan por la ruta ("2,9"). */
  failed: string | undefined;
  onReview: () => void;
  children: ReactNode;
}

/**
 * El marco del resultado de una ronda. Es una pantalla propia (y no el último
 * paso de la ronda) porque ya no se responde nada: aquí solo se lee.
 *
 * No hay flecha de volver ni vuelta atrás posible: la ronda que la trajo se
 * reemplazó, así que el "atrás" del sistema significa lo mismo que "Continuar"
 * — cerrar el resultado y volver al menú de Ejercicios.
 */
export function SummaryFrame({ title, failed, onReview, children }: SummaryFrameProps) {
  const { colors } = useTheme();
  const router = useScreenRouter();
  const close = useCallback(() => router.dismissAll(), [router]);
  useBackAction(close);

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <Header title={title} />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {children}
      </ScrollView>

      <BottomActionBar
        label="Continuar"
        onPress={close}
        secondary={reviewAction(parsePositions(failed).length, onReview)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  content: {
    padding: spacing.md,
    paddingBottom: spacing.xl,
  },
});
