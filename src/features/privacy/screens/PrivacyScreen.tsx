import { ReactNode } from 'react';
import { Linking, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Header, NumberHeading, TextLink } from '@/shared/design-system';
import { useScreenRouter } from '@/shared/navigation';
import { borders, controls, radii, spacing, typography, useTheme } from '@/shared/theme';

import { hyphenate } from '../hyphenate';
import { POLICY, POLICY_VERSION } from '../policy';

/** La política de privacidad. La misma pantalla es la página pública en la web. */
export function PrivacyScreen() {
  const { colors } = useTheme();
  const router = useScreenRouter();
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <Header title="Política de privacidad" onBack={() => router.back()} />
      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + spacing.xl }]}
        showsVerticalScrollIndicator={false}
      >
        <Text style={[styles.version, { color: colors.textSecondary }]}>{POLICY_VERSION}</Text>
        {POLICY.map(({ title, paragraphs, items, email }, index) => (
          <View
            key={title}
            style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}
          >
            <NumberHeading number={index + 1} title={title} />
            {paragraphs.map((paragraph) => (
              <Paragraph key={paragraph}>{paragraph}</Paragraph>
            ))}
            {items?.map((item) => (
              <Bullet key={item}>
                <Paragraph>{item}</Paragraph>
              </Bullet>
            ))}
            {email !== undefined && <EmailLink email={email} />}
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

function Paragraph({ children }: { children: string }) {
  const { colors } = useTheme();
  return (
    <Text
      accessibilityLabel={children}
      android_hyphenationFrequency="full"
      style={[styles.body, { color: colors.textPrimary }]}
    >
      {hyphenate(children)}
    </Text>
  );
}

function EmailLink({ email }: { email: string }) {
  return (
    <View style={styles.email}>
      <TextLink
        label={email}
        onPress={() => {
          // Si el equipo no tiene app de correo, no pasa nada: la dirección se lee.
          Linking.openURL(`mailto:${email}`).catch(() => undefined);
        }}
      />
    </View>
  );
}

function Bullet({ children }: { children: ReactNode }) {
  const { colors } = useTheme();
  return (
    <View style={styles.item}>
      <View style={styles.dotLine}>
        <View style={[styles.dot, { backgroundColor: colors.brand }]} />
      </View>
      <View style={styles.itemText}>{children}</View>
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
    gap: spacing.md,
  },
  version: {
    ...typography.subtitle,
    textAlign: 'center',
  },
  card: {
    padding: spacing.md,
    gap: spacing.md,
    borderRadius: radii.lg,
    borderWidth: borders.regular,
  },
  body: {
    ...typography.document,
    textAlign: 'justify',
  },
  item: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  // Del alto de una línea: el punto queda centrado con la primera.
  dotLine: {
    height: typography.document.lineHeight,
    justifyContent: 'center',
  },
  dot: {
    width: controls.bulletSize,
    height: controls.bulletSize,
    borderRadius: radii.pill,
  },
  // El enlace trae su propio aire para el dedo: se descuenta para alinearlo con el texto.
  email: {
    alignSelf: 'flex-start',
    marginLeft: -spacing.sm,
    marginVertical: -spacing.md,
  },
  itemText: {
    flex: 1,
  },
});
