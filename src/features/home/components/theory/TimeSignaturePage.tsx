import { useCallback, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import {
  barUnitsOf,
  figureById,
  figureOfDenominator,
  FIGURES,
  MAX_BEATS,
  Meter,
  meterReading,
  MIN_BEATS,
  noteItem,
  numberWord,
  RhythmItem,
  wholeDivisions,
} from '@/domain/rhythm';
import { METER_DEMO_BPM } from '@/domain/lessons';
import { PushButton } from '@/shared/design-system';
import { controls, spacing, typography, useTheme } from '@/shared/theme';

import { useRhythmDemos } from '../../hooks/useRhythmDemos';
import { BpmSlider } from '../BpmSlider';
import { FramedFigureGlyph } from '../notation/FigureGlyph';
import { PulseLine } from '../notation/PulseLine';
import { DashedBox } from './DashedBox';
import { DashedDivider } from './DashedDivider';
import { NumberWheel } from './NumberWheel';
import { DemoHint, RhythmDemo } from './RhythmDemo';
import { RichText, TheoryHeading } from './RichText';
import { ChecklistItem, TheoryChecklist } from './TheoryChecklist';

const NUMERATORS = Array.from({ length: MAX_BEATS - MIN_BEATS + 1 }, (_, i) => MIN_BEATS + i);
/** Las cinco figuras que se conocen: 1, 2, 4, 8 y 16. */
const DENOMINATORS = FIGURES.map(wholeDivisions);

/** Los pulsos del selector: dos compases, como en el dibujo de la hoja. */
const PULSE_BARS = 2;
const PULSES_TAG = 'pulses';

/** Dos compases de 4/4 llenos de formas distintas: cuatro negras, y dos blancas. */
const MIXED_METER: Meter = { beats: 4, beatFigure: 'quarter' };
const MIXED: readonly RhythmItem[] = [
  noteItem('quarter'),
  noteItem('quarter'),
  noteItem('quarter'),
  noteItem('quarter'),
  noteItem('half'),
  noteItem('half'),
];
const MIXED_CAPACITY = 2 * barUnitsOf(MIXED_METER);

const NOTICE: readonly ChecklistItem[] = [
  {
    segments: [
      'Se escribe ',
      { text: 'una sola vez', mark: 'highlight' },
      ', al principio. Solo se vuelve a escribir si el compás cambia.',
    ],
  },
  {
    segments: [
      'Lo que hay dentro de cada compás ',
      { text: 'suma justo sus pulsos', mark: 'highlight' },
      ': ni uno más, ni uno menos.',
    ],
  },
];

/**
 * Módulo 4 · Página 2: el indicador de compás. Dos ruedas (el numerador en
 * azul, el denominador en rojo) cambian el compás a voluntad, y con ellas la
 * frase que lo explica, cómo se lee y una línea de pulsos (sin figuras: en
 * un 4/4 no van solo negras, van cuatro pulsos de negra). Después, por qué
 * el 4 es la negra y un 4/4 lleno de figuras distintas que suman lo mismo.
 */
export function TimeSignaturePage() {
  const { colors } = useTheme();
  const demos = useRhythmDemos();
  const [beats, setBeats] = useState(4);
  const [denominator, setDenominator] = useState(4);
  const [bpm, setBpm] = useState(METER_DEMO_BPM);
  const playing = demos.isPlaying(PULSES_TAG);
  // Cambiar el compás o el tempo corta lo que suena: lo siguiente se escucha
  // ya cambiado. Estables: la rueda arma su gesto con ellos y no debe
  // rehacerlo a mitad de un arrastre.
  const { stop } = demos;
  const changeBeats = useCallback(
    (value: number) => {
      if (playing) stop();
      setBeats(value);
    },
    [playing, stop],
  );
  const changeDenominator = useCallback(
    (value: number) => {
      if (playing) stop();
      setDenominator(value);
    },
    [playing, stop],
  );
  const changeBpm = useCallback(
    (value: number) => {
      if (playing) stop();
      setBpm(value);
    },
    [playing, stop],
  );
  const beatFigure = figureOfDenominator(denominator) ?? 'quarter';
  const meter: Meter = { beats, beatFigure };
  const figureName = figureById(beatFigure).name.toLowerCase();

  return (
    <View style={styles.page}>
      <TheoryHeading>El indicador de compás</TheoryHeading>
      <RichText
        segments={[
          'Al principio se escriben dos números, uno encima del otro: es el ',
          { text: 'indicador de compás', mark: 'highlight' },
          '. Dice cómo es cada compás.',
        ]}
      />

      <DemoHint>Arrastra cada número hacia arriba o hacia abajo para cambiarlo.</DemoHint>
      <View style={styles.signature}>
        <View style={styles.wheels}>
          <NumberWheel
            values={NUMERATORS}
            value={beats}
            onChange={changeBeats}
            color={colors.secondaryText}
            accessibilityLabel="Numerador: pulsos por compás"
          />
          <View style={[styles.signatureBar, { backgroundColor: colors.textPrimary }]} />
          <NumberWheel
            values={DENOMINATORS}
            value={denominator}
            onChange={changeDenominator}
            color={colors.heart}
            accessibilityLabel="Denominador: la figura que vale un pulso"
          />
        </View>
        <View style={styles.explanation}>
          <DashedBox>
            <RichText
              segments={[
                'Cada ',
                { text: 'compás', mark: 'highlight' },
                ' tiene ',
                { text: beats === 1 ? 'un' : numberWord(beats), mark: 'secondary' },
                beats === 1
                  ? ' pulso, y ese pulso equivale a una '
                  : ' pulsos, y cada pulso equivale a una ',
                { text: figureName, mark: 'heart' },
                '.',
              ]}
            />
          </DashedBox>
          <Text style={[styles.reading, { color: colors.textSecondary }]}>
            Se lee <Text style={{ color: colors.textPrimary }}>{`"${meterReading(meter)}"`}</Text>
          </Text>
        </View>
      </View>

      <PulseLine meter={meter} bars={PULSE_BARS} playhead={demos.playheadOf(PULSES_TAG)} />

      <View style={styles.player}>
        <PushButton
          variant="solid"
          size="compact"
          icon={playing ? 'pause' : 'play'}
          accessibilityLabel={playing ? 'Detener' : 'Escuchar los pulsos'}
          disabled={!demos.ready}
          onPress={() => demos.togglePulses(PULSES_TAG, meter, PULSE_BARS, bpm)}
        />
        <View style={styles.tempo}>
          <RichText segments={['Tempo: ', { figure: 'quarter' }, ` = ${bpm} BPM`]} />
        </View>
      </View>
      <BpmSlider bpm={bpm} onChange={changeBpm} />

      <DashedDivider />

      <RichText
        segments={[
          '¿Por qué un 4 es la negra? Porque es la figura de la que caben ',
          { text: '4 en una redonda', mark: 'highlight' },
          '. Cada figura tiene su número:',
        ]}
      />
      <View style={styles.figures}>
        {FIGURES.map((figure) => (
          <View
            key={figure.id}
            style={styles.figure}
            accessible
            accessibilityLabel={`${figure.name}: ${wholeDivisions(figure)}`}
          >
            <FramedFigureGlyph
              figure={figure.id}
              space={controls.figureSpaceTile}
              color={colors.textPrimary}
            />
            <Text style={[styles.figureNumber, { color: colors.textPrimary }]}>
              {wholeDivisions(figure)}
            </Text>
          </View>
        ))}
      </View>
      <RichText
        segments={[
          'Por eso, desde el módulo de Figuras musicales, contamos un ',
          { text: 'pulso', mark: 'heart' },
          ' por cada negra: ¡con un 4 abajo, la negra es el pulso!',
        ]}
      />

      <DashedDivider />

      <RichText
        segments={[
          'Dentro de un compás no tiene que ir una figura por pulso: cabe ',
          { text: 'cualquier combinación', mark: 'highlight' },
          ' que sume sus pulsos. Por ejemplo, en un 4/4:',
        ]}
      />
      <RhythmDemo
        demos={demos}
        tag="four-four"
        items={MIXED}
        capacity={MIXED_CAPACITY}
        meter={MIXED_METER}
        showTimeSignature
        showCount
        label="dos compases de cuatro cuartos"
      />

      <DashedDivider />

      <TheoryChecklist items={NOTICE} />
    </View>
  );
}

const styles = StyleSheet.create({
  page: {
    gap: spacing.lg,
  },
  signature: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  wheels: {
    alignItems: 'center',
  },
  signatureBar: {
    width: controls.numberWheelWidth,
    height: controls.signatureBarHeight,
    borderRadius: controls.signatureBarHeight / 2,
  },
  player: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  tempo: {
    flex: 1,
  },
  explanation: {
    flex: 1,
    gap: spacing.sm,
  },
  reading: {
    ...typography.chip,
    flexShrink: 0,
  },
  figures: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  figure: {
    alignItems: 'center',
    gap: spacing.xs,
  },
  figureNumber: {
    ...typography.note,
    flexShrink: 0,
  },
});
