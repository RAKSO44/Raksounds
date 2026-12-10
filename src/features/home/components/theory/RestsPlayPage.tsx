import { useCallback, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { barItems, FOUR_FOUR, isFull, RhythmBar } from '@/domain/rhythm';
import { PushButton } from '@/shared/design-system';
import { spacing, typography, useTheme } from '@/shared/theme';

import { useBarPlayback } from '../../hooks/useBarPlayback';
import { DashedDivider } from './DashedDivider';
import { FigurePlayground, PlaygroundTool } from './FigurePlayground';
import { RichText, TheoryHeading } from './RichText';
import { ChecklistItem, TheoryChecklist } from './TheoryChecklist';

const TO_REMEMBER: readonly ChecklistItem[] = [
  { segments: ['Un silencio dura lo mismo que su figura, pero no suena.'] },
  { segments: ['El puntillo le suma a la figura la mitad de lo que dura.'] },
  { segments: ['La ligadura une dos notas en un solo sonido.'] },
];

/** La ayuda de una línea junto al botón: dice qué hace tocar en este momento. */
function hintOf(tool: PlaygroundTool | null, full: boolean): string {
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
  const { colors } = useTheme();
  const playback = useBarPlayback();
  const [bar, setBar] = useState<RhythmBar | null>(null);
  const [tool, setTool] = useState<PlaygroundTool | null>(null);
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

      <View style={styles.player}>
        <PushButton
          variant="solid"
          size="compact"
          icon={playing ? 'pause' : 'play'}
          accessibilityLabel={playing ? 'Detener' : 'Escuchar la barra'}
          disabled={!full || !playback.ready}
          onPress={() => {
            if (playing) stop();
            else if (bar !== null) playback.play(barItems(bar), { beatsPerBar: FOUR_FOUR.beats });
          }}
        />
        <Text style={[styles.hint, { color: colors.textSecondary }]}>{hintOf(tool, full)}</Text>
      </View>

      <FigurePlayground
        rests
        modifiers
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
  player: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  hint: {
    ...typography.chip,
    flex: 1,
    flexShrink: 0,
  },
});
