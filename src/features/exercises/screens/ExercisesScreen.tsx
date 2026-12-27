import { ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { MaterialCommunityIcons } from '@expo/vector-icons';

import { EXERCISE_KINDS, ExerciseKind } from '@/domain/ear-training';
import { SINGING_KINDS, SingingKind } from '@/domain/singing';
import { Header, HeadphonesIcon, PushButton } from '@/shared/design-system';
import { XpTotal } from '@/shared/experience';
import { useScreenRouter } from '@/shared/navigation';
import { iconSizes, motion, spacing, typography, useTheme } from '@/shared/theme';

import {
  MODE_DESCRIPTIONS,
  MODE_ICONS,
  MODE_LABELS,
  SINGING_DESCRIPTIONS,
  SINGING_ICONS,
  SINGING_LABELS,
} from '../labels';
import { MicPermissionDialog } from '../components';
import { useMicrophoneGate } from '../hooks/useMicrophoneGate';

/**
 * Menú de la sección Ejercicios, en dos bloques: los ejercicios auditivos
 * (identificar lo que suena) y los de entonación (cantarlo). La dificultad se
 * elige después, en su propia pantalla.
 */
export function ExercisesScreen() {
  const { colors } = useTheme();
  const router = useScreenRouter();

  const micGate = useMicrophoneGate();

  const openLevels = (mode: ExerciseKind | SingingKind) =>
    router.push({ pathname: '/exercise/levels', params: { mode } });
  // Sin micrófono no se puede cantar: el permiso se pide antes de entrar.
  const openSinging = (kind: SingingKind) => micGate.requestThen(() => openLevels(kind));

  // Los de entonación entran después de los auditivos, siguiendo la cascada.
  const singingDelay = EXERCISE_KINDS.length * motion.stagger;

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <Header
        icon={<HeadphonesIcon />}
        title="Ejercicios"
        titleAction={{
          accessibilityLabel: 'Cómo funcionan los Ejercicios',
          onPress: () => router.push('/guide/exercises'),
        }}
      >
        <XpTotal />
      </Header>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.sectionHeader}>
          <MaterialCommunityIcons
            name="ear-hearing"
            size={iconSizes.sm}
            color={colors.textSecondary}
          />
          <Text style={[styles.sectionLabel, { color: colors.textSecondary }]}>
            Ejercicios auditivos
          </Text>
        </View>

        {EXERCISE_KINDS.map((kind, index) => (
          <Animated.View
            key={kind}
            entering={FadeInDown.duration(motion.enter).delay(index * motion.stagger)}
          >
            <PushButton
              variant="selectable"
              icon={MODE_ICONS[kind]}
              iconPlacement="start"
              label={MODE_LABELS[kind]}
              sublabel={MODE_DESCRIPTIONS[kind]}
              fullWidth
              yieldsToScroll
              accessibilityLabel={MODE_LABELS[kind]}
              onPress={() => openLevels(kind)}
            />
          </Animated.View>
        ))}

        <View style={[styles.sectionHeader, styles.sectionSpacing]}>
          <MaterialCommunityIcons
            name="microphone"
            size={iconSizes.sm}
            color={colors.textSecondary}
          />
          <Text style={[styles.sectionLabel, { color: colors.textSecondary }]}>
            Ejercicios de entonación
          </Text>
        </View>

        {SINGING_KINDS.map((kind, index) => (
          <Animated.View
            key={kind}
            entering={FadeInDown.duration(motion.enter).delay(
              singingDelay + index * motion.stagger,
            )}
          >
            <PushButton
              variant="selectable"
              icon={SINGING_ICONS[kind]}
              iconPlacement="start"
              label={SINGING_LABELS[kind]}
              sublabel={SINGING_DESCRIPTIONS[kind]}
              fullWidth
              yieldsToScroll
              accessibilityLabel={SINGING_LABELS[kind]}
              onPress={() => openSinging(kind)}
            />
          </Animated.View>
        ))}
      </ScrollView>

      <MicPermissionDialog visible={micGate.denied} onClose={micGate.dismiss} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  content: {
    padding: spacing.md,
    paddingTop: spacing.lg,
    paddingBottom: spacing.xl,
    gap: spacing.md,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  sectionSpacing: {
    marginTop: spacing.md,
  },
  sectionLabel: {
    ...typography.sectionLabel,
  },
});
