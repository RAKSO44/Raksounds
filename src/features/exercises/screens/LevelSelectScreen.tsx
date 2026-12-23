import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';

import {
  EXERCISE_KINDS,
  hasScopeChoice,
  levelByNumber,
  LevelScope,
  parseExerciseKind,
} from '@/domain/ear-training';
import { parseSingingKind } from '@/domain/singing';
import { BottomActionBar, Header } from '@/shared/design-system';
import { spacing, useTheme } from '@/shared/theme';

import {
  addedIntervalsLabel,
  levelRowsFor,
  MODE_LABELS,
  SINGING_LABELS,
  TIER_TONES,
} from '../labels';
import { LevelOption, LevelScopeSheet } from '../components';

/**
 * Elección de dificultad, común a los ejercicios auditivos y a los de
 * entonación: cada modo trae su propia escala de niveles (`levelRowsFor`).
 *
 * El botón de empezar sigue deshabilitado (gris, sin gesto) hasta que hay un
 * nivel elegido: es el mismo contrato del "Continuar" de una lección.
 *
 * Al cantar intervalos, elegir un nivel abre además un panel para practicarlo
 * con los anteriores o solo. En los demás ejercicios esa elección no existe.
 */
export function LevelSelectScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const params = useLocalSearchParams<{ mode?: string }>();
  const [selected, setSelected] = useState<number | null>(null);
  const [choosingScope, setChoosingScope] = useState(false);

  // Un modo desconocido en la ruta (enlace viejo o escrito a mano) cae en el
  // primer tipo en vez de dejar la pantalla sin título ni destino.
  const singingKind = parseSingingKind(params.mode);
  const exerciseKind = parseExerciseKind(params.mode) ?? EXERCISE_KINDS[0];
  const title = singingKind === null ? MODE_LABELS[exerciseKind] : SINGING_LABELS[singingKind];

  /** El nivel de intervalos si, en este modo, se puede practicar solo. */
  const scopedLevel = (number: number | null) => {
    if (singingKind !== 'singInterval' || number === null) return null;
    const level = levelByNumber(number);
    return level !== null && hasScopeChoice(level) ? level : null;
  };
  const scopeLevel = choosingScope ? scopedLevel(selected) : null;

  const select = (number: number) => {
    setSelected(number);
    setChoosingScope(scopedLevel(number) !== null);
  };

  const start = (scope: LevelScope) => {
    setChoosingScope(false);
    if (selected === null) return;
    const level = String(selected);
    if (singingKind !== null) {
      router.push({ pathname: '/exercise/sing', params: { kind: singingKind, level, scope } });
      return;
    }
    router.push({ pathname: '/exercise/round', params: { mode: exerciseKind, level } });
  };

  const confirm = () => {
    if (scopedLevel(selected) !== null) setChoosingScope(true);
    else start('all');
  };

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <Header title={title} onBack={() => router.back()} />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {levelRowsFor(singingKind ?? exerciseKind).map((row) => (
          <LevelOption
            key={row.number}
            number={row.number}
            tier={row.tier}
            summary={row.summary}
            selected={selected === row.number}
            onSelect={() => select(row.number)}
          />
        ))}
      </ScrollView>

      <BottomActionBar label="Confirmar" disabled={selected === null} onPress={confirm} />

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
