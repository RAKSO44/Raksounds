import { memo, ReactNode, useCallback } from 'react';
import { StyleSheet, View } from 'react-native';

import { figureById, FigureId, FIGURES } from '@/domain/rhythm';
import { PushButton } from '@/shared/design-system';
import { controls, spacing } from '@/shared/theme';

import { FigurePulse, useFigurePulse } from '../../hooks/useFigurePulse';
import { FigureTile } from '../notation/FigureTile';
import { PulseTrace } from '../PulseTrace';
import { DashedBox } from './DashedBox';
import { DashedDivider } from './DashedDivider';
import { RichText, TheoryHeading } from './RichText';

const ALL_FIGURES: readonly FigureId[] = FIGURES.map((figure) => figure.id);

/**
 * Módulo 3 · Página 3: las figuras se cuentan con el pulso. Se fija "un pulso
 * = una negra", se oye, y con eso se oye cuánto vale cada figura sobre el pulso.
 */
export function FiguresPulsePage() {
  return (
    <View style={styles.page}>
      <TheoryHeading>¿Cómo se usan las figuras musicales?</TheoryHeading>
      <RichText
        segments={[
          'Para usar las figuras musicales y contar con ellas, usaremos el ',
          { text: 'pulso', mark: 'heart' },
          '.',
        ]}
      />
      <RichText
        segments={[
          'Aprenderemos esto a detalle en el módulo de "Compases y métrica". Por ahora, contaremos así:',
        ]}
      />
      <DashedBox>
        <RichText
          segments={[
            'Un ',
            { text: 'pulso', mark: 'heart' },
            ' = una negra ',
            { figure: 'quarter' },
          ]}
          strong
          centered
        />
      </DashedBox>
      <PulseDemos
        between={
          <>
            <DashedDivider />
            <RichText
              segments={[
                'Si la negra vale un pulso, como ya sabemos cuánto duran las demás figuras musicales, también podemos saber su duración respecto a ese pulso:',
              ]}
            />
          </>
        }
      />
    </View>
  );
}

/**
 * Los dos reproductores de la hoja y lo que va entre ellos. Sus pulsos viven
 * AQUÍ y no en la página: cada golpe vuelve a pintar solo esta parte, no
 * todos los párrafos (`between` llega ya creado y React no lo repinta).
 */
function PulseDemos({ between }: { between: ReactNode }) {
  const quarter = useFigurePulse('quarter');
  const free = useFigurePulse(null);
  const { stop: stopQuarter, toggle: toggleQuarter } = quarter;
  const { stop: stopFree, toggle: toggleFree } = free;

  // Arrancar uno detiene el otro: el metrónomo es uno solo.
  const playQuarter = useCallback(() => {
    stopFree();
    toggleQuarter();
  }, [stopFree, toggleQuarter]);
  const playFree = useCallback(() => {
    stopQuarter();
    toggleFree();
  }, [stopQuarter, toggleFree]);

  return (
    <>
      <PulseDemo pulse={quarter} label="la negra sobre el pulso" onToggle={playQuarter} />
      {between}
      <View style={styles.freeDemo}>
        <PulseDemo pulse={free} label="la figura elegida sobre el pulso" onToggle={playFree} />
        <FigureChooser selected={free.figure} onChoose={free.choose} />
      </View>
    </>
  );
}

interface PulseDemoProps {
  pulse: FigurePulse;
  /** Lo que suena, para el lector de pantalla ("Escuchar la negra sobre el pulso"). */
  label: string;
  onToggle: () => void;
}

/**
 * Reproducir/pausar junto al oxímetro, alineado con su trazo. Pausar lo
 * detiene del todo: al volver a reproducir arranca desde el pulso fuerte.
 */
function PulseDemo({ pulse, label, onToggle }: PulseDemoProps) {
  return (
    <View style={styles.demo}>
      <PushButton
        variant="solid"
        size="compact"
        icon={pulse.running ? 'pause' : 'play'}
        accessibilityLabel={pulse.running ? 'Detener' : `Escuchar ${label}`}
        disabled={!pulse.ready}
        onPress={onToggle}
      />
      <View style={styles.trace}>
        <PulseTrace beat={pulse.beat} withFigures />
      </View>
    </View>
  );
}

interface FigureChooserProps {
  selected: FigureId | null;
  onChoose: (figure: FigureId | null) => void;
}

/**
 * Las cinco figuras: tocar una la elige y tocarla de nuevo la quita (queda
 * solo el pulso). `memo`: los golpes no la repintan.
 */
const FigureChooser = memo(function FigureChooser({ selected, onChoose }: FigureChooserProps) {
  return (
    <View style={styles.chooser}>
      {ALL_FIGURES.map((figure) => (
        <FigureTile
          key={figure}
          figure={figure}
          space={controls.figureSpaceTile}
          active={selected === figure}
          accessibilityLabel={`${figureById(figure).name} sobre el pulso`}
          onPress={() => onChoose(selected === figure ? null : figure)}
        />
      ))}
    </View>
  );
});

const styles = StyleSheet.create({
  page: {
    gap: spacing.lg,
  },
  demo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  trace: {
    flex: 1,
  },
  freeDemo: {
    gap: spacing.md,
  },
  chooser: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
});
