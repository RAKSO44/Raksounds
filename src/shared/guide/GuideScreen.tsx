import { ReactNode } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Header } from '@/shared/design-system';
import { useScreenRouter } from '@/shared/navigation';
import { controls, spacing, typography, useTheme } from '@/shared/theme';

interface GuideScreenProps {
  /** La sección que se explica. */
  title: string;
  /** El ícono de la sección, en grande. */
  icon: ReactNode;
  /** Para qué sirve, en una frase. */
  purpose: string;
  children: ReactNode;
}

/** El marco de la guía de una sección: para qué sirve y sus partes, con piezas reales. */
export function GuideScreen({ title, icon, purpose, children }: GuideScreenProps) {
  const { colors } = useTheme();
  const router = useScreenRouter();
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <Header title={title} onBack={() => router.back()} />
      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + spacing.xl }]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.hero}>
          {icon}
          <Text style={[styles.purpose, { color: colors.textPrimary }]}>{purpose}</Text>
        </View>
        {children}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  content: {
    width: '100%',
    maxWidth: controls.pathMaxWidth,
    alignSelf: 'center',
    padding: spacing.md,
    paddingTop: spacing.lg,
    gap: spacing.xl,
  },
  hero: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  purpose: {
    ...typography.headerTitle,
    flex: 1,
  },
});
