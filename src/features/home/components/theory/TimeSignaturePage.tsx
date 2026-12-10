import { StyleSheet, Text, View } from 'react-native';

import {
  barUnitsOf,
  denominatorOf,
  FIGURES,
  Meter,
  noteItem,
  RhythmItem,
  wholeDivisions,
} from '@/domain/rhythm';
import { controls, spacing, typography, useTheme } from '@/shared/theme';

import { useRhythmDemos } from '../../hooks/useRhythmDemos';
import { FramedFigureGlyph } from '../notation/FigureGlyph';
import { DashedDivider } from './DashedDivider';
import { RhythmDemo } from './RhythmDemo';
import { RichText, TheoryHeading } from './RichText';
import { ChecklistItem, TheoryChecklist } from './TheoryChecklist';

/** El ejemplo de la hoja: 3/4, el que se lee "tres por cuatro". */
const METER: Meter = { beats: 3, beatFigure: 'quarter' };
const DENOMINATOR = denominatorOf(METER);

/** Dos compases de 3/4 llenos de formas distintas: blanca + negra, y tres negras. */
const FILLED: readonly RhythmItem[] = [
  noteItem('half'),
  noteItem('quarter'),
  noteItem('quarter'),
  noteItem('quarter'),
  noteItem('quarter'),
];
const CAPACITY = 2 * barUnitsOf(METER);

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
 * Módulo 4 · Página 3: la cifra indicadora. Qué dice cada número (el de
 * arriba cuenta pulsos; el de abajo nombra la figura del pulso por cuántas
 * caben en una redonda) y un 3/4 escrito con figuras distintas que suman lo
 * mismo en cada compás.
 */
export function TimeSignaturePage() {
  const { colors } = useTheme();
  const demos = useRhythmDemos();
  const label = [styles.partText, { color: colors.textPrimary }];
  const number = [styles.number, { color: colors.textPrimary }];

  return (
    <View style={styles.page}>
      <TheoryHeading>La cifra indicadora</TheoryHeading>
      <RichText
        segments={[
          'Al principio de la partitura se escriben dos números, uno encima del otro. Es la ',
          { text: 'cifra indicadora', mark: 'highlight' },
          ', y dice cómo es cada compás.',
        ]}
      />

      <View
        style={styles.anatomy}
        accessible
        accessibilityLabel={`${METER.beats} sobre ${DENOMINATOR}. Numerador: cuántos pulsos tiene cada compás. Denominador: qué figura vale un pulso.`}
      >
        <View style={styles.part}>
          <Text style={number}>{METER.beats}</Text>
          <Text style={label}>
            <Text style={{ color: colors.brandText }}>Numerador: </Text>
            cuántos pulsos tiene cada compás.
          </Text>
        </View>
        <View style={styles.part}>
          <Text style={number}>{DENOMINATOR}</Text>
          <Text style={label}>
            <Text style={{ color: colors.brandText }}>Denominador: </Text>
            qué figura vale un pulso.
          </Text>
        </View>
      </View>
      <RichText
        segments={[
          'Se lee ',
          { text: '"tres por cuatro"', mark: 'highlight' },
          ': compases de tres pulsos, y cada pulso es una negra.',
        ]}
      />

      <DashedDivider />

      <RichText
        segments={['¿Por qué un 4 significa negra? Porque es la figura de la que caben ', {
          text: '4 en una redonda',
          mark: 'highlight',
        }, '. Cada figura tiene su número:']}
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
          ' por cada negra: ¡en los compases que tienen un 4 abajo, la negra es el pulso!',
        ]}
      />

      <DashedDivider />

      <RichText segments={['Dentro de un 3/4 cabe cualquier combinación que sume tres pulsos:']} />
      <RhythmDemo
        demos={demos}
        tag="three-four"
        items={FILLED}
        capacity={CAPACITY}
        meter={METER}
        showTimeSignature
        showCount
        finalBar
        label="dos compases de tres por cuatro"
      />

      <DashedDivider />

      <RichText segments={['Nota que:']} />
      <TheoryChecklist items={NOTICE} />
    </View>
  );
}

const styles = StyleSheet.create({
  page: {
    gap: spacing.lg,
  },
  anatomy: {
    gap: spacing.sm,
  },
  part: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  number: {
    ...typography.noteLarge,
    width: controls.timeSignatureNumberWidth,
    textAlign: 'center',
    flexShrink: 0,
  },
  partText: {
    ...typography.body,
    flex: 1,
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
