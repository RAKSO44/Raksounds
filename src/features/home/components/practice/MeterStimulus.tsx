import { StyleSheet, View } from 'react-native';

import { FIGURE_DEMO_BPM, meterPulse, Stimulus } from '@/domain/lessons';
import { barUnitsOf, writtenItem } from '@/domain/rhythm';
import { spacing } from '@/shared/theme';

import { useBarPlayback } from '../../hooks/useBarPlayback';
import { ClipPlayer } from '../../hooks/useClipPlayer';
import { BarPlayer } from '../BarPlayer';
import { PulseLine } from '../notation/PulseLine';
import { ScoreLine } from '../notation/ScoreLine';

interface MeterStimulusProps {
  stimulus: Extract<Stimulus, { kind: 'pulses' | 'score' }>;
  player: ClipPlayer;
  revealed: boolean;
}

/**
 * Unos compases que se miran y se escuchan (con la línea roja), de solo
 * pulsos o con figuras. Lo que se pregunta (el número que falta, el
 * indicador, cuál es el fuerte, el silencio que falta) aparece recién al corregir.
 */
export function MeterStimulus({ stimulus, player, revealed }: MeterStimulusProps) {
  // Por el mismo reproductor que lo demás: solo suena una cosa a la vez.
  const playback = useBarPlayback(player);
  const { meter, bars } = stimulus;
  const capacity = bars * barUnitsOf(meter);
  const missing = stimulus.kind === 'score' ? stimulus.missing : undefined;
  const items =
    stimulus.kind === 'score'
      ? [...stimulus.figures, ...(missing !== undefined && revealed ? [missing] : [])].map(
          writtenItem,
        )
      : null;

  return (
    <View style={styles.container}>
      {stimulus.kind === 'pulses' || items === null ? (
        <PulseLine
          meter={meter}
          bars={bars}
          playhead={playback.playhead}
          braces={stimulus.kind === 'pulses' && (stimulus.braces || revealed)}
          // Los que hay que contar: al corregir, cada uno con su número.
          numbered={stimulus.kind === 'pulses' && !stimulus.braces && !stimulus.count}
          count={stimulus.kind === 'pulses' && stimulus.count}
          hiddenBeat={stimulus.kind === 'pulses' && !revealed ? stimulus.hiddenBeat : undefined}
          flat={stimulus.kind === 'pulses' && stimulus.flat === true && !revealed}
          showTimeSignature={stimulus.kind === 'pulses' && stimulus.showSignature === true}
          label="Una línea de pulsos dividida en compases"
        />
      ) : (
        <ScoreLine
          items={items}
          capacity={capacity}
          meter={meter}
          showTimeSignature={revealed || missing !== undefined}
          // Los pulsos que quedan sin nada encima son los que faltan.
          showCount={missing !== undefined}
          playhead={playback.playhead}
        />
      )}
      <BarPlayer
        playing={playback.playhead !== null}
        disabled={!playback.ready}
        hint="Escucha cómo suena."
        onPlay={() => {
          if (items === null) playback.playPulses(meter, bars, FIGURE_DEMO_BPM);
          else playback.play(items, { ...meterPulse(meter), lengthUnits: capacity });
        }}
        onStop={playback.stop}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.md,
  },
});
