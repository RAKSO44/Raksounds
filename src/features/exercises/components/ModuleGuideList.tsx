import { StyleSheet, Text, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

import { ExerciseModule, isLearned, PathModule, PracticeKind, STAGES } from '@/domain/lessons';
import {
  BottomSheetControls,
  PushButton,
  resolveTone,
  useBottomSheet,
} from '@/shared/design-system';
import { stageTone, useLessonProgressStore } from '@/shared/lesson-progress';
import { controls, elevation, iconSizes, spacing, typography, useTheme } from '@/shared/theme';

import { moduleLevelsLabel } from '../labels';

interface ModuleGuideListProps {
  mode: PracticeKind;
  modules: readonly ExerciseModule[];
  /** Se tocó un módulo: hay que llevar a la ruta y quitar el panel. */
  onOpen: (module: PathModule, sheet: BottomSheetControls) => void;
}

/**
 * Módulos de la ruta que usa un ejercicio y desde qué nivel, agrupados por
 * etapa, cada uno con el círculo y el color
 * que tiene allí (dorado con ✓ si ya se completó). Va dentro de un panel, y
 * tocar uno lleva a verlo.
 */
export function ModuleGuideList({ mode, modules, onOpen }: ModuleGuideListProps) {
  const { colors } = useTheme();
  const sheet = useBottomSheet();
  const progress = useLessonProgressStore((state) => state.modules);

  return STAGES.map((stage) => {
    const entries = modules.filter(({ module }) =>
      stage.modules.some(({ id }) => id === module.id),
    );
    if (entries.length === 0) return null;
    const tone = resolveTone(stageTone(stage.number), colors);
    return (
      <View key={stage.number} style={styles.stage}>
        <Text style={[styles.stageLabel, { color: tone.text }]}>
          Etapa {stage.number}: {stage.title}
        </Text>
        {entries.map(({ module, levels }) => {
          const learned = isLearned(module, progress);
          const levelsLabel = levels.length === 0 ? undefined : moduleLevelsLabel(mode, levels);
          // El ✓ se ve, pero un lector de pantalla no lo dice.
          const spoken = [module.title, levelsLabel, learned ? 'Completado' : undefined];
          return (
            <PushButton
              key={module.id}
              variant="selectable"
              size="compact"
              fullWidth
              yieldsToScroll
              iconPlacement="start"
              glyph={() => (
                // Dos círculos iguales, uno asomando bajo el otro: un borde
                // inferior deformaba el círculo.
                <View>
                  <View
                    style={[
                      styles.circle,
                      styles.lip,
                      { backgroundColor: learned ? colors.warningShadow : tone.lip },
                    ]}
                  />
                  <View
                    style={[
                      styles.circle,
                      styles.face,
                      { backgroundColor: learned ? colors.warning : tone.face },
                    ]}
                  >
                    {learned ? (
                      <MaterialCommunityIcons
                        name="check-bold"
                        size={iconSizes.md}
                        color={colors.textOnBrand}
                      />
                    ) : (
                      <Text style={[styles.number, { color: tone.onFace }]}>{module.number}</Text>
                    )}
                  </View>
                </View>
              )}
              label={module.title}
              labelStyle={styles.title}
              sublabel={levelsLabel}
              trailing={(color) => (
                <MaterialCommunityIcons name="chevron-right" size={iconSizes.lg} color={color} />
              )}
              accessibilityLabel={`Ver el módulo ${module.number}: ${spoken.filter((part) => part !== undefined).join('. ')}`}
              onPress={() => onOpen(module, sheet)}
            />
          );
        })}
      </View>
    );
  });
}

const styles = StyleSheet.create({
  stage: {
    gap: spacing.sm,
    paddingBottom: spacing.sm,
  },
  stageLabel: {
    ...typography.sectionLabel,
    flexShrink: 0,
  },
  title: {
    textAlign: 'left',
  },
  circle: {
    width: controls.guideBadgeSize,
    height: controls.guideBadgeSize,
    borderRadius: controls.guideBadgeSize / 2,
  },
  lip: {
    position: 'absolute',
    top: elevation.buttonLip,
  },
  face: {
    // Reserva el alto del labio, como en `PushButton`.
    marginBottom: elevation.buttonLip,
    alignItems: 'center',
    justifyContent: 'center',
  },
  number: {
    ...typography.note,
    // Poppins reserva más espacio debajo que encima y el número quedaba alto:
    // la línea mide lo que el círculo y se quita el relleno de Android.
    lineHeight: controls.guideBadgeSize,
    includeFontPadding: false,
    textAlign: 'center',
  },
});
