import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';

import {
  EXERCISE_KINDS,
  hasScopeChoice,
  levelByNumber,
  LevelScope,
  parseExerciseKind,
} from '@/domain/ear-training';
import { PathModule, pendingModules } from '@/domain/lessons';
import { parseSingingKind } from '@/domain/singing';
import { BottomActionBar, CompassIcon, Header } from '@/shared/design-system';
import {
  useLessonProgressStore,
  usePracticeGuideStore,
  useStageSelectionStore,
  wasAdvised,
} from '@/shared/lesson-progress';
import { useScreenRouter } from '@/shared/navigation';
import { spacing, useTheme } from '@/shared/theme';

import {
  addedIntervalsLabel,
  levelRowsFor,
  MODE_LABELS,
  SINGING_LABELS,
  TIER_TONES,
} from '../labels';
import {
  LevelModulesSheet,
  LevelOption,
  LevelScopeSheet,
  PracticeAdviceSheet,
} from '../components';

/**
 * Elección de dificultad, común a los ejercicios auditivos y a los de
 * entonación: cada modo trae su propia escala de niveles (`levelRowsFor`).
 *
 * La brújula de la cabecera dice en qué módulo de la ruta se aprende cada nivel
 * y lleva a verlo.
 *
 * El botón de empezar sigue deshabilitado (gris, sin gesto) hasta que hay un
 * nivel elegido: es el mismo contrato del "Continuar" de una lección.
 *
 * "Confirmar" avisa antes si del nivel falta ver algo en la ruta. Nada se
 * bloquea: "Practicar igual" entra, y ese nivel no vuelve a avisar.
 *
 * Al cantar intervalos, "Confirmar" abre además un panel para practicar el
 * nivel con los anteriores o solo. Elegir un nivel solo lo marca. En los demás
 * ejercicios esa elección no existe.
 */
export function LevelSelectScreen() {
  const { colors } = useTheme();
  const router = useScreenRouter();
  const params = useLocalSearchParams<{ mode?: string; level?: string }>();
  const [showingModules, setShowingModules] = useState(false);
  const [choosingScope, setChoosingScope] = useState(false);

  // Un modo desconocido en la ruta (enlace viejo o escrito a mano) cae en el
  // primer tipo en vez de dejar la pantalla sin título ni destino.
  const singingKind = parseSingingKind(params.mode);
  const exerciseKind = parseExerciseKind(params.mode) ?? EXERCISE_KINDS[0];
  const mode = singingKind ?? exerciseKind;
  const rows = levelRowsFor(mode);
  // El aviso de la ruta trae ya elegido el nivel que se acaba de alcanzar.
  const [selected, setSelected] = useState<number | null>(
    () => rows.find(({ number }) => number === Number(params.level))?.number ?? null,
  );
  const progress = useLessonProgressStore((state) => state.modules);
  const [advising, setAdvising] = useState(false);
  const title = singingKind === null ? MODE_LABELS[exerciseKind] : SINGING_LABELS[singingKind];

  /** El nivel de intervalos si, en este modo, se puede practicar solo. */
  const scopedLevel = (number: number | null) => {
    if (singingKind !== 'singInterval' || number === null) return null;
    const level = levelByNumber(number);
    return level !== null && hasScopeChoice(level) ? level : null;
  };
  const scopeLevel = choosingScope ? scopedLevel(selected) : null;

  const start = (scope: LevelScope) => {
    if (selected === null) return;
    const level = String(selected);
    if (singingKind !== null) {
      router.push({ pathname: '/exercise/sing', params: { kind: singingKind, level, scope } });
      return;
    }
    router.push({ pathname: '/exercise/round', params: { mode: exerciseKind, level } });
  };

  const enter = () => {
    if (scopedLevel(selected) !== null) setChoosingScope(true);
    else start('all');
  };

  const missing =
    selected === null ? [] : pendingModules(progress, { kind: mode, level: selected });

  const confirm = () => {
    if (selected === null) return;
    const { advised } = usePracticeGuideStore.getState();
    if (missing.length === 0 || wasAdvised({ kind: mode, level: selected }, advised)) enter();
    else setAdvising(true);
  };

  const openModule = ({ id }: PathModule) => {
    useStageSelectionStore.getState().openModule(id);
    router.dismissTo('/');
  };

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <Header
        title={title}
        onBack={() => router.back()}
        action={{
          icon: <CompassIcon />,
          accessibilityLabel: 'En qué módulo se ve cada nivel',
          onPress: () => setShowingModules(true),
        }}
      />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {rows.map((row) => (
          <LevelOption
            key={row.number}
            number={row.number}
            tier={row.tier}
            summary={row.summary}
            selected={selected === row.number}
            onSelect={() => setSelected(row.number)}
          />
        ))}
      </ScrollView>

      <BottomActionBar label="Confirmar" disabled={selected === null} onPress={confirm} />

      {showingModules && (
        <LevelModulesSheet
          mode={mode}
          onOpenModule={openModule}
          onClose={() => setShowingModules(false)}
        />
      )}

      {advising && selected !== null && (
        <PracticeAdviceSheet
          mode={mode}
          levelNumber={selected}
          modules={missing}
          opensPanel={scopedLevel(selected) !== null}
          onPractice={() => {
            usePracticeGuideStore.getState().advise({ kind: mode, level: selected });
            enter();
          }}
          onOpenModule={openModule}
          onClose={() => setAdvising(false)}
        />
      )}

      {scopeLevel !== null && (
        <LevelScopeSheet
          levelNumber={scopeLevel.number}
          ownSummary={addedIntervalsLabel(scopeLevel)}
          tone={TIER_TONES[scopeLevel.tier]}
          onStart={start}
          onClose={() => setChoosingScope(false)}
        />
      )}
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
    gap: spacing.md,
  },
});
