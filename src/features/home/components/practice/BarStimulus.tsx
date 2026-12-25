import { StyleSheet, View } from 'react-native';

import { meterClip } from '@/domain/lessons';
import {
  barUnitsOf,
  Meter,
  WrittenId,
  writtenGroups,
  writtenItem,
  writtenName,
} from '@/domain/rhythm';
import { spacing } from '@/shared/theme';

import { ClipPlayer } from '../../hooks/useClipPlayer';
import { ListenButton } from '../ListenButton';
import { ScoreLine } from '../notation/ScoreLine';

interface WrittenBarProps {
  meter: Meter;
  figures: readonly WrittenId[];
  /** Las notas por las que se pregunta: van en azul. */
  highlight?: readonly number[];
  /** Con la cuenta y la barra de duración: dirían la respuesta. */
  revealed: boolean;
}

/** Un compás escrito, con su indicador. */
export function WrittenBar({ meter, figures, highlight = [], revealed }: WrittenBarProps) {
  const blue = highlight.map((index) => `${writtenName(figures[index])} (la ${index + 1}.ª)`);
  return (
    <View
      accessible
      accessibilityLabel={`El compás: ${writtenGroups(figures).join(', ')}${blue.length === 0 ? '' : `. En azul: ${blue.join(' y ')}`}`}
    >
      <ScoreLine
        items={figures.map(writtenItem)}
        capacity={barUnitsOf(meter)}
        meter={meter}
        showTimeSignature
        showCount={revealed}
        showDuration={revealed}
        highlight={highlight}
      />
    </View>
  );
}

/** Un compás escrito con una nota señalada. Al corregir, se puede escuchar. */
export function BarStimulus({ player, ...bar }: WrittenBarProps & { player: ClipPlayer }) {
  return (
    <View style={styles.container}>
      {bar.revealed && (
        <View style={styles.listen}>
          <ListenButton
            accessibilityLabel="El compás"
            disabled={!player.ready}
            onPress={() => player.play(meterClip(bar.meter, bar.figures, { countIn: true }))}
          />
        </View>
      )}
      <WrittenBar {...bar} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.lg,
  },
  listen: {
    flexDirection: 'row',
    justifyContent: 'center',
  },
});
