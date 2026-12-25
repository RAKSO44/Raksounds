import { useCallback, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import {
  barItems,
  FIGURES,
  FOUR_FOUR,
  isFull,
  Prolongation,
  restIdOf,
  RhythmBar,
  WrittenId,
} from '@/domain/rhythm';
import { spacing } from '@/shared/theme';

import { useBarPlayback } from '../../hooks/useBarPlayback';
import { BarPlayer } from '../BarPlayer';
import { DashedDivider } from './DashedDivider';
import { FigurePlayground } from './FigurePlayground';
import { RichText, TheoryHeading } from './RichText';
import { ChecklistItem, TheoryChecklist } from './TheoryChecklist';

/** Las cinco figuras y sus silencios. */
const PALETTE: readonly WrittenId[] = [
  ...FIGURES.map(({ id }) => id),
  ...FIGURES.map(({ id }) => restIdOf(id)),
];

const TOOLS: readonly Prolongation[] = ['dot', 'tie'];

const TO_REMEMBER: readonly ChecklistItem[] = [
  { segments: ['Un silencio dura lo mismo que su figura, pero no suena.'] },
  { segments: ['El puntillo le suma a la figura la mitad de lo que dura.'] },
  { segments: ['La ligadura une dos notas en un solo sonido.'] },
];

/** La ayuda de una línea junto al botón: dice qué hace tocar en este momento. */
function hintOf(tool: Prolongation | null, full: boolean): string {
  if (tool === 'dot') return 'Toca una figura del compás para ponerle o quitarle el puntillo.';
  if (tool === 'tie') return 'Toca una nota del compás para ligarla con la siguiente.';
  if (full) return '¡Compás lleno! Dale play para escucharlo.';
  return 'Toca o arrastra para llenar el compás. Mantén presionada una figura para quitarla.';
}

/**
 * Módulo 6 · Página 3: la barra de "¡Experimenta un poco!" del Módulo 3,
 * ahora un compás de 4/4 con silencios, puntillo y ligadura. El botón de
 * escuchar va ARRIBA, junto a la barra, con una sola línea de ayuda que
 * cambia según lo que hace tocar (llenar, o la herramienta encendida): así
 * se escucha sin perder de vista la barra que suena.
 */
export function RestsPlayPage() {
  const playback = useBarPlayback();
  const [bar, setBar] = useState<RhythmBar | null>(null);
  const [tool, setTool] = useState<Prolongation | null>(null);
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
      <RichText segments={['Ahora el compás también acepta silencios, puntillos y ligaduras.']} />

      <BarPlayer
        playing={playing}
        disabled={!full || !playback.ready}
        hint={hintOf(tool, full)}
        onPlay={() => {
          if (bar !== null) playback.play(barItems(bar), { beatsPerBar: FOUR_FOUR.beats });
        }}
        onStop={stop}
      />

      <FigurePlayground
        palette={PALETTE}
        tools={TOOLS}
        pulse
        meter={FOUR_FOUR}
        onChange={handleChange}
        onSound={stop}
        onToolChange={setTool}
        playhead={playback.playhead}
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
