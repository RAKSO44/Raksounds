import { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { NumberHeading } from '@/shared/design-system';
import { spacing } from '@/shared/theme';

interface GuideStepProps {
  number: number;
  title: string;
  children: ReactNode;
}

/** Una parte de la guía: su título y, debajo, lo que se ve o se toca. */
export function GuideStep({ number, title, children }: GuideStepProps) {
  return (
    <View style={styles.root}>
      <NumberHeading number={number} title={title} />
      <View style={styles.body}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    gap: spacing.md,
  },
  body: {
    gap: spacing.sm,
  },
});
