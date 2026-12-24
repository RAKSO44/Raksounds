import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { formatNoteName } from '@/domain/music-theory';
import { BookIcon, Header } from '@/shared/design-system';
import { useRevealScroll } from '@/shared/scroll';
import { useSettingsStore } from '@/shared/settings';
import { spacing, typography, useTheme } from '@/shared/theme';

import {
  RootNotePicker,
  ScaleDegreeButtons,
  ScaleFamilySelector,
  ScaleKeyboard,
  ScaleSubtypeSelector,
} from '../components';
import { FAMILY_LABELS } from '../labels';
import { useRevealOnChange } from '../hooks/useRevealOnChange';
import { useScalePlayer } from '../hooks/useScalePlayer';

export function LibraryScreen() {
  const { colors } = useTheme();
  const {
    root,
    setRoot,
    family,
    setFamily,
    scaleType,
    setScaleType,
    scale,
    ready,
    pressDegree,
    releaseDegree,
    keyboard,
    pressKey,
    releaseKey,
  } = useScalePlayer();
  const showOctave = useSettingsStore((state) => state.showOctave);
  // Al elegir otra escala, los botones de las notas se traen a la vista.
  const { scrollRef, onScrollLayout, onScroll, reveal } = useRevealScroll(0);
  const onNotesLayout = useRevealOnChange(scaleType, reveal);

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <Header icon={<BookIcon />} title="Librería">
        {/* La escala elegida: al bajar hasta el teclado, los selectores ya no se ven. */}
        <Text style={[styles.current, { color: colors.textOnBrand }]}>
          {formatNoteName(root)} {FAMILY_LABELS[family].toLowerCase()}
        </Text>
      </Header>

      <ScrollView
        ref={scrollRef}
        onLayout={onScrollLayout}
        onScroll={onScroll}
        scrollEventThrottle={16}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <SectionLabel>Nota base</SectionLabel>
        <RootNotePicker selected={root} onSelect={setRoot} />

        <SectionLabel>Tipo</SectionLabel>
        <ScaleFamilySelector selected={family} onSelect={setFamily} />
        <ScaleSubtypeSelector family={family} selected={scaleType} onSelect={setScaleType} />

        <SectionLabel>Notas</SectionLabel>
        <View onLayout={onNotesLayout}>
          <ScaleDegreeButtons
            degrees={scale.degrees}
            onPressDegree={pressDegree}
            onReleaseDegree={releaseDegree}
            disabled={!ready}
            showOctave={showOctave}
          />
        </View>
        <ScaleKeyboard
          layout={keyboard}
          degrees={scale.degrees}
          disabled={!ready}
          onPressKey={pressKey}
          onReleaseKey={releaseKey}
        />
        {!ready && (
          <Text style={[styles.hint, { color: colors.textSecondary }]}>Cargando sonidos…</Text>
        )}
      </ScrollView>
    </View>
  );
}

/** Rótulo de sección reutilizado dentro de la pantalla. */
function SectionLabel({ children }: { children: string }) {
  const { colors } = useTheme();
  return <Text style={[styles.sectionLabel, { color: colors.textSecondary }]}>{children}</Text>;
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
  current: {
    ...typography.note,
    flexShrink: 0,
  },
  sectionLabel: {
    ...typography.sectionLabel,
    marginTop: spacing.sm,
  },
  hint: {
    ...typography.caption,
  },
});
