import { useCallback, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { barItems, isFull, RhythmBar } from '@/domain/rhythm';
import { spacing } from '@/shared/theme';

import { useBarPlayback } from '../../hooks/useBarPlayback';
import { BarPlayer } from '../BarPlayer';
import { DashedBox } from './DashedBox';
import { DashedDivider } from './DashedDivider';
import { REFERENCE_TIP } from './definitions';
import { FigurePlayground } from './FigurePlayground';
import { RichText, Segment, TheoryHeading } from './RichText';
import { TheoryBullets } from './TheoryBullets';
import { ChecklistItem, TheoryChecklist } from './TheoryChecklist';

const INSTRUCTIONS: readonly (readonly Segment[])[] = [
  [
    { text: 'Toca', mark: 'highlight' },
    ' o ',
    { text: 'arrastra', mark: 'highlight' },
    ' las figuras para llenar la barra.',
  ],
  [{ text: 'Mantén presionadas', mark: 'highlight' }, ' las figuras en la barra para quitarlas.'],
];

const TO_REMEMBER: readonly ChecklistItem[] = [
  {
    segments: [
      'Las figuras musicales necesitan una ',
      { text: 'referencia', mark: 'highlight', tip: REFERENCE_TIP, tipIcon: 'heart' },
      ' sobre la cual contar.',
    ],
  },
  {
    segments: [
      'Las figuras musicales son ',
      { text: '"las letras"', mark: 'highlight' },
      ' que usaremos para aprender a leer y escribir música.',
    ],
  },
];

/**
 * Módulo 3 · Página 4: llenar una barra con figuras y, ya llena, escucharla
 * entera sobre el pulso.
 */
export function FiguresPlayPage() {
  const playback = useBarPlayback();
  const [bar, setBar] = useState<RhythmBar | null>(null);
  const full = bar !== null && isFull(bar);
  const playing = playback.playhead !== null;

  // Cambiar la barra (o tocar una figura) corta la reproducción: lo que sonaba ya no es la barra.
  const { stop } = playback;
  const handleChange = useCallback(
    (next: RhythmBar) => {
      setBar(next);
      stop();
    },
    [stop],
  );

  return (
    <View style={styles.page}>
      <TheoryHeading>¡Experimenta un poco!</TheoryHeading>
      <RichText segments={['Esta barrita puede contener el tamaño de una redonda.']} />

      <FigurePlayground onChange={handleChange} onSound={stop} playhead={playback.playhead} />

      <DashedBox>
        <TheoryBullets items={INSTRUCTIONS} />
      </DashedBox>

      <BarPlayer
        playing={playing}
        disabled={!full || !playback.ready}
        hint={
          full
            ? '¡Escucha cómo suena! Recuerda que asumimos que un pulso es una negra.'
            : 'Llena por completo la barra para escuchar cómo suena.'
        }
        onPlay={() => {
          if (bar !== null) playback.play(barItems(bar), { beatsPerBar: 4 });
        }}
        onStop={stop}
      />

      <DashedDivider />

      <RichText segments={['Para recordar:']} />
      <TheoryChecklist items={TO_REMEMBER} />
    </View>
  );
}

const styles = StyleSheet.create({
  page: {
    gap: spacing.lg,
  },
});
