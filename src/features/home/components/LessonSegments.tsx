import { StyleSheet, View } from 'react-native';

import { controls, radii, spacing, useTheme } from '@/shared/theme';

interface LessonSegmentsProps {
  done: number;
  total: number;
}

/**
 * Las rayitas bajo el ícono de Ejercicios: una por lección, para que se vea
 * que son varias y cuántas van. Doradas las hechas (el color del progreso) y
 * tenues las pendientes. Con todas hechas el botón entero ya es dorado, y ahí
 * se pintan del color de su ícono.
 */
export function LessonSegments({ done, total }: LessonSegmentsProps) {
  const { colors } = useTheme();
  const doneColor = done === total ? colors.textOnWarning : colors.warning;
  return (
    <View style={styles.row}>
      {Array.from({ length: total }, (_, index) => (
        <View
          key={index}
          style={[
            styles.segment,
            { backgroundColor: index < done ? doneColor : colors.progressShine },
          ]}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: spacing.xs,
  },
  segment: {
    width: controls.lessonSegmentWidth,
    height: controls.lessonSegmentHeight,
    borderRadius: radii.pill,
  },
});
