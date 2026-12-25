import { ReactNode, useCallback, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { ConfirmDialog, ExerciseProgressBar, Header } from '@/shared/design-system';
import { useBackAction } from '@/shared/navigation';
import { spacing, useTheme } from '@/shared/theme';

interface RoundFrameProps {
  title: string;
  /** Ejercicios ya superados (`useRoundProgress`). */
  completed: number;
  total: number;
  /** Lo que se pregunta antes de abandonar. */
  leaveTitle: string;
  leaveMessage: string;
  onLeave: () => void;
  /** El ejercicio, su hoja de corrección y la barra de abajo. */
  children: ReactNode;
}

/**
 * El marco de toda tanda de ejercicios (lecciones, rondas de oído y de canto):
 * cabecera, barra de progreso y la pregunta antes de salir. Tanto la flecha
 * como el "atrás" del sistema piden confirmación: una tanda a medias no se
 * recupera, así que salir nunca puede ser un accidente.
 */
export function RoundFrame({
  title,
  completed,
  total,
  leaveTitle,
  leaveMessage,
  onLeave,
  children,
}: RoundFrameProps) {
  const { colors } = useTheme();
  const [leaving, setLeaving] = useState(false);
  const askToLeave = useCallback(() => setLeaving(true), []);
  useBackAction(askToLeave);

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <Header title={title} onBack={askToLeave} />

      <View style={styles.progress}>
        <ExerciseProgressBar completed={completed} total={total} />
      </View>

      {children}

      <ConfirmDialog
        visible={leaving}
        title={leaveTitle}
        message={leaveMessage}
        confirmLabel="Salir"
        cancelLabel="Seguir"
        onConfirm={onLeave}
        onCancel={() => setLeaving(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  progress: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.md,
  },
});
