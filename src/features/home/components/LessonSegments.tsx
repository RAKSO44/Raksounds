import { StyleSheet, View } from 'react-native';

import { controls, radii, spacing, useTheme } from '@/shared/theme';

interface LessonSegmentsProps {
  /** Si cada lección está hecha, en su orden. */
  lessons: readonly boolean[];
}

/**
 * Las rayitas bajo el ícono de Ejercicios: una por lección, para que se vea
 * que son varias y cuáles van: si solo se hizo la segunda, la dorada es la del
 * medio. Doradas las hechas (el color del progreso) y tenues las pendientes. Con todas hechas el botón entero ya es dorado, y ahí
 * se pintan del color de su ícono.
 */
export function LessonSegments({ lessons }: LessonSegmentsProps) {
  const { colors } = useTheme();
  const doneColor = lessons.every(Boolean) ? colors.textOnWarning : colors.warning;
  return (
    <View style={styles.row}>
      {lessons.map((done, index) => (
        <View
          key={index}
          style={[styles.segment, { backgroundColor: done ? doneColor : colors.progressShine }]}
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
