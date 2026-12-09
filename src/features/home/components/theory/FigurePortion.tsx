import { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { figureById, FigureId, lockedBar } from '@/domain/rhythm';
import { spacing } from '@/shared/theme';

import { useFigureSound } from '../../hooks/useFigureSound';
import { BAR_HEIGHT } from '../notation/FigureBox';
import { RhythmBarView } from '../notation/RhythmBarView';
import { Pizza } from './Pizza';

const WHOLE_UNITS = figureById('whole').units;

/**
 * Cuánto ocupa una figura de la "unidad entera" (la redonda), visto de dos
 * formas: una pizza de la que solo esa parte se ve entera, y la misma barra
 * de "¡Experimenta un poco!" con la figura ocupando lo que le toca. Tocar la
 * figura de la barra la hace sonar.
 */
export function FigurePortion({ figure }: { figure: FigureId }) {
  const sound = useFigureSound();
  const [width, setWidth] = useState(0);
  const units = figureById(figure).units;
  const bar = useMemo(() => lockedBar(WHOLE_UNITS, [figure]), [figure]);

  return (
    <View style={styles.portion}>
      <View style={styles.pizza}>
        <Pizza fraction={units / WHOLE_UNITS} />
      </View>
      {/* Con su alto desde el principio: el recuadro mide ya lo que medirá y
          se trae a la vista entero, aunque la barra se dibuje un fotograma después. */}
      <View style={styles.bar} onLayout={(event) => setWidth(event.nativeEvent.layout.width)}>
        {width > 0 && (
          <RhythmBarView bar={bar} width={width} onPress={() => sound.play(figure)} />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  portion: {
    gap: spacing.md,
  },
  pizza: {
    alignItems: 'center',
  },
  bar: {
    height: BAR_HEIGHT,
  },
});
