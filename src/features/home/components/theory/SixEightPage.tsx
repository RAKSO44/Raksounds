import { StyleSheet, View } from 'react-native';

import { METERS } from '@/domain/rhythm';
import { spacing } from '@/shared/theme';

import { useRhythmDemos } from '../../hooks/useRhythmDemos';
import { DashedDivider } from './DashedDivider';
import { MeterDemo } from './MeterDemo';
import { RichText, Segment, TheoryHeading } from './RichText';
import { ChecklistItem, TheoryChecklist } from './TheoryChecklist';

const [, , SIX_EIGHT] = METERS;

const USE: readonly Segment[] = [
  'Se cuenta "1, 2, 3, 4, 5, 6". Se oye en muchas ',
  { text: 'baladas', mark: 'highlight' },
  ' y canciones de cuna.',
];

const NOTICE: readonly ChecklistItem[] = [
  {
    segments: [
      'El ',
      { text: 'primer pulso', mark: 'highlight' },
      ' de cada compás siempre es el fuerte.',
    ],
  },
  {
    segments: [
      'El cuarto es ',
      { text: 'semifuerte', mark: 'highlight' },
      ': más que los débiles, menos que el primero.',
    ],
  },
];

/**
 * El compás de 6/8 · Página única. Es lo que la hoja de la métrica decía del
 * 6/8, con su propio módulo: aquí el pulso deja de ser la negra.
 */
export function SixEightPage() {
  const demos = useRhythmDemos();
  return (
    <View style={styles.page}>
      <TheoryHeading>El compás de 6/8</TheoryHeading>
      <RichText
        segments={[
          'Hasta ahora, el ',
          { text: 'pulso', mark: 'heart' },
          ' era la negra. En el ',
          { text: '6/8', mark: 'highlight' },
          ' el pulso es la corchea, y cada compás tiene seis:',
        ]}
      />

      <MeterDemo demos={demos} meter={SIX_EIGHT} use={USE} />

      <DashedDivider />

      <TheoryChecklist items={NOTICE} />
    </View>
  );
}

const styles = StyleSheet.create({
  page: {
    gap: spacing.lg,
  },
});
