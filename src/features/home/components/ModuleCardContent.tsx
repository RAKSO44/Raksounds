import { StyleSheet, Text, View } from 'react-native';

import { lessonCompletion, ModuleProgress, PathModule } from '@/domain/lessons';
import { PushButton, PushButtonTone, resolveTone } from '@/shared/design-system';
import { controls, spacing, typography, useTheme } from '@/shared/theme';

import { LessonSegments } from './LessonSegments';

interface ModuleCardContentProps {
  module: PathModule;
  /** Color de la etapa: etiqueta "Módulo N" y botones sin completar. */
  tone: PushButtonTone;
  progress: ModuleProgress;
  onTheory: () => void;
  onPractice: () => void;
}

/**
 * El interior de un módulo abierto: su temario a la izquierda y, a la derecha,
 * sus dos entradas (Teoría arriba, Práctica abajo) en el color de la etapa,
 * cada una dorada cuando ya se hizo.
 * Nada bloquea: las dos se pueden abrir siempre, en cualquier orden.
 */
export function ModuleCardContent({
  module,
  tone,
  progress,
  onTheory,
  onPractice,
}: ModuleCardContentProps) {
  const { colors } = useTheme();
  const stage = resolveTone(tone, colors);
  const { theoryCompleted: theoryDone, practiceCompleted: practiceDone } = progress;
  // Vacío si la práctica es una sola: sin rayitas.
  const lessons = module.lessonId === null ? [] : lessonCompletion(progress, module.lessonId);
  const practiceLabel = practiceDone
    ? 'Ejercicios (completados)'
    : lessons.length > 0
      ? `Ejercicios (${lessons.filter(Boolean).length} de ${lessons.length} ${lessons.length === 1 ? 'lección' : 'lecciones'})`
      : 'Ejercicios';

  return (
    <View style={styles.row}>
      <View style={styles.texts}>
        <Text style={[styles.number, { color: stage.text }]}>Módulo {module.number}</Text>
        <Text style={[styles.title, { color: colors.textPrimary }]}>{module.title}</Text>
        {module.topics.map((topic) => (
          <View key={topic} style={styles.topic}>
            <Text style={[styles.topicText, { color: colors.textSecondary }]}>•</Text>
            <Text style={[styles.topicText, styles.topicLabel, { color: colors.textSecondary }]}>
              {topic}
            </Text>
          </View>
        ))}
      </View>

      <View style={styles.actions}>
        <PushButton
          variant="solid"
          tone={theoryDone ? 'warning' : tone}
          icon="book-open-variant"
          fillHeight
          accessibilityLabel={theoryDone ? 'Teoría (leída)' : 'Teoría'}
          style={styles.action}
          onPress={onTheory}
        />
        <PushButton
          variant="solid"
          tone={practiceDone ? 'warning' : tone}
          icon="dumbbell"
          glyph={lessons.length > 0 ? () => <LessonSegments lessons={lessons} /> : undefined}
          fillHeight
          accessibilityLabel={practiceLabel}
          style={styles.action}
          onPress={onPractice}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
  },
  texts: {
    flex: 1,
    padding: spacing.md,
    gap: spacing.xs,
  },
  number: {
    ...typography.sectionLabel,
    flexShrink: 0,
  },
  title: {
    ...typography.question,
    flexShrink: 0,
  },
  topic: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  topicText: {
    ...typography.subtitle,
  },
  topicLabel: {
    flex: 1,
  },
  // Uno encima del otro, repartiéndose el alto del temario.
  actions: {
    gap: spacing.sm,
    padding: spacing.sm,
  },
  action: {
    flex: 1,
    width: controls.moduleCardButtonWidth,
  },
});
