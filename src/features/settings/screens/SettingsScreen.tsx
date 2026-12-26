import { ScrollView, StyleSheet, View } from 'react-native';

import { Header, PushButton, SectionCard } from '@/shared/design-system';
import { useSettingsStore } from '@/shared/settings';
import { useScreenRouter } from '@/shared/navigation';
import { spacing, useTheme } from '@/shared/theme';

import { AccountSection, SettingToggle, ThemeModeSelector } from '../components';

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
        <SectionCard
          icon="vibrate"
          title="Háptica"
          headerRight={
            <SettingToggle
              accessibilityLabel="Háptica"
              value={hapticsEnabled}
              onValueChange={setHapticsEnabled}
            />
          }
        />

        <SectionCard
          icon="volume-high"
          title="Efectos de sonido"
          headerRight={
            <SettingToggle
              accessibilityLabel="Efectos de sonido"
              value={soundEffectsEnabled}
              onValueChange={setSoundEffectsEnabled}
            />
          }
        />

        <SectionCard
          icon="numeric"
          title="Octava"
          headerRight={
            <SettingToggle
              accessibilityLabel="Octava"
              value={showOctave}
              onValueChange={setShowOctave}
            />
          }
        />

        <SectionCard icon="palette" title="Apariencia">
          <ThemeModeSelector selected={themeMode} onSelect={setThemeMode} />
        </SectionCard>

        <AccountSection />

        <SectionCard icon="information" title="Acerca de">
          <PushButton
            label="Créditos"
            icon="heart"
            variant="selectable"
            fullWidth
            onPress={() => router.push('/credits')}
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
    paddingTop: spacing.lg,
    paddingBottom: spacing.xl,
    gap: spacing.lg,
  },
});
