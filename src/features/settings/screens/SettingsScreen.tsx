import { ScrollView, StyleSheet, View } from 'react-native';

import { Header, PushButton, SectionCard } from '@/shared/design-system';
import { useSettingsStore } from '@/shared/settings';
import { useScreenRouter } from '@/shared/navigation';
import { spacing, useTheme } from '@/shared/theme';

import { SettingRows, ThemeModeSelector } from '../components';

export function SettingsScreen() {
  const { colors } = useTheme();
  const router = useScreenRouter();
  const hapticsEnabled = useSettingsStore((state) => state.hapticsEnabled);
  const setHapticsEnabled = useSettingsStore((state) => state.setHapticsEnabled);
  const themeMode = useSettingsStore((state) => state.themeMode);
  const setThemeMode = useSettingsStore((state) => state.setThemeMode);
  const showOctave = useSettingsStore((state) => state.showOctave);
  const setShowOctave = useSettingsStore((state) => state.setShowOctave);
  const soundEffectsEnabled = useSettingsStore((state) => state.soundEffectsEnabled);
  const setSoundEffectsEnabled = useSettingsStore((state) => state.setSoundEffectsEnabled);

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <Header title="Configuración" onBack={() => router.back()} />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <SettingRows
          rows={[
            {
              icon: 'vibrate',
              title: 'Háptica',
              value: hapticsEnabled,
              onChange: setHapticsEnabled,
            },
            {
              icon: 'volume-high',
              title: 'Efectos de sonido',
              value: soundEffectsEnabled,
              onChange: setSoundEffectsEnabled,
            },
            { icon: 'numeric', title: 'Octava', value: showOctave, onChange: setShowOctave },
          ]}
        />

        <SectionCard compact icon="palette" title="Apariencia">
          <ThemeModeSelector selected={themeMode} onSelect={setThemeMode} />
        </SectionCard>

        <SectionCard compact icon="information" title="Acerca de">
          <PushButton
            label="Créditos"
            icon="heart"
            iconPlacement="start"
            variant="selectable"
            size="compact"
            fullWidth
            onPress={() => router.push('/credits')}
          />
          <PushButton
            label="Política de privacidad"
            icon="shield-lock"
            iconPlacement="start"
            variant="selectable"
            size="compact"
            fullWidth
            onPress={() => router.push('/privacidad')}
          />
        </SectionCard>
      </ScrollView>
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
    gap: spacing.lg,
  },
});
