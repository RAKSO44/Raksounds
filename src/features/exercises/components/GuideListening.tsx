import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Exercise, IntervalId } from '@/domain/ear-training';
import { Callout } from '@/shared/guide';
import { controls, spacing } from '@/shared/theme';

import { useNotePlayer } from '../hooks/useNotePlayer';
import { IntervalExercise } from './IntervalExercise';

const EXERCISE: Exercise = {
  kind: 'interval',
  root: { letter: 'C', accidental: 0 },
  rootOctave: 4,
  rootMidi: 60,
  answer: 'P5',
  options: ['M3', 'P5', 'P8'],
};

/** Un ejercicio auditivo de verdad, sin puntos: se corrige al elegir. */
export function GuideListening() {
  const player = useNotePlayer();
  const [selected, setSelected] = useState<IntervalId | null>(null);
  return (
    <View>
      <View style={styles.overKeys}>
        <Callout point="down" side="left" inset={controls.noteTileSize / 2}>
          Toca y escucha
        </Callout>
      </View>
      <IntervalExercise
        exercise={EXERCISE}
        selected={selected}
        revealed={selected !== null}
        player={player}
        onSelect={setSelected}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  // Del ancho de las dos teclas, para que la flecha caiga sobre la primera.
  overKeys: {
    width: controls.noteTileSize * 2 + spacing.lg,
    alignSelf: 'center',
  },
});
