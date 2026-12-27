import { ReactNode } from 'react';
import { KeyboardAvoidingView, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Header, TooltipHost } from '@/shared/design-system';
import { useScreenRouter } from '@/shared/navigation';
import { controls, spacing, typography, useTheme } from '@/shared/theme';

interface FormScreenProps {
  title: string;
  /** Una frase que explica qué hacer. */
  intro?: string;
  /** Qué salió mal al enviar. */
  error?: string | null;
  children: ReactNode;
  /** Los botones, bajo el error. */
  actions: ReactNode;
}

/** El marco de todo formulario de la cuenta: el teclado nunca tapa el campo. */
export function FormScreen({ title, intro, error, children, actions }: FormScreenProps) {
  const { colors } = useTheme();
  const router = useScreenRouter();
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <Header title={title} onBack={() => router.back()} />
      <KeyboardAvoidingView behavior="padding" style={styles.root}>
        <ScrollView
          contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + spacing.xl }]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {intro != null && (
            <Text style={[styles.intro, { color: colors.textSecondary }]}>{intro}</Text>
          )}
          <TooltipHost>
            <View style={styles.fields}>{children}</View>
          </TooltipHost>
          {error != null && (
            <Text accessibilityRole="alert" style={[styles.error, { color: colors.dangerText }]}>
              {error}
            </Text>
          )}
          {actions}
        </ScrollView>
      </KeyboardAvoidingView>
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
    padding: spacing.lg,
    gap: spacing.md,
  },
  fields: {
    gap: spacing.md,
  },
  intro: {
    ...typography.body,
  },
  error: {
    ...typography.chip,
  },
});
