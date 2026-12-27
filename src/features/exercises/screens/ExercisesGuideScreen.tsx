import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { LevelTier } from '@/domain/ear-training';
import { HeadphonesIcon } from '@/shared/design-system';
import { GuideScreen, GuideStep } from '@/shared/guide';
import { controls, spacing } from '@/shared/theme';

import { GuideListening, GuideSinging, LevelOption } from '../components';

const LEVELS: readonly { number: number; tier: LevelTier; summary: string }[] = [
  { number: 1, tier: 'easy', summary: 'Fácil' },
  { number: 3, tier: 'medium', summary: 'Intermedio' },
  { number: 5, tier: 'hard', summary: 'Difícil' },
];

/** Qué se practica en Ejercicios. Se abre al tocar su cabecera. */
export function ExercisesGuideScreen() {
  const [level, setLevel] = useState(1);
  return (
    <GuideScreen
      title="Tus Ejercicios"
      icon={<HeadphonesIcon size={controls.guideIconSize} />}
      purpose="Entrena tu oído y tu voz."
    >
      <GuideStep number={1} title="Reconoce lo que suena">
        <GuideListening />
      </GuideStep>

      <GuideStep number={2} title="Cántalo">
        <GuideSinging />
      </GuideStep>

      <GuideStep number={3} title="Sube de nivel">
        <View style={styles.levels}>
          {LEVELS.map(({ number, tier, summary }) => (
            <LevelOption
              key={number}
              number={number}
              tier={tier}
              summary={summary}
              selected={level === number}
              onSelect={() => setLevel(number)}
            />
          ))}
        </View>
      </GuideStep>
    </GuideScreen>
  );
}

const styles = StyleSheet.create({
  levels: {
    gap: spacing.sm,
  },
});
