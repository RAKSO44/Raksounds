import { StyleSheet, View } from 'react-native';

import { STAGES } from '@/domain/lessons';
import { MapIcon, resolveTone } from '@/shared/design-system';
import { Callout, GuideScreen, GuideStep } from '@/shared/guide';
import { stageTone } from '@/shared/lesson-progress';
import { controls, elevation, radii, spacing, useTheme } from '@/shared/theme';

import { GuideModule } from '../components/GuideModule';
import { GuideNode } from '../components/GuideNode';
import { StageCardHeader } from '../components/StageCardHeader';

const STAGE = STAGES[1];

/** Qué es la Ruta y cómo se recorre. Se abre al tocar la cabecera de la Ruta. */
export function PathGuideScreen() {
  const { colors } = useTheme();
  const tone = stageTone(STAGES[0].number);
  const card = resolveTone(stageTone(STAGE.number), colors);
  return (
    <GuideScreen
      title="Tu Ruta"
      icon={<MapIcon size={controls.guideIconSize} />}
      purpose="Aprende música paso a paso, desde cero."
    >
      <GuideStep number={1} title="Abre un módulo">
        <GuideModule />
      </GuideStep>

      <GuideStep number={2} title="Píntalo de dorado">
        <View style={styles.nodes}>
          <GuideNode tone={tone} theory={false} practice={false} label="Sin empezar" />
          <GuideNode tone={tone} theory practice={false} label="Teoría leída" />
          <GuideNode tone={tone} theory practice label="¡Completo!" />
        </View>
      </GuideStep>

      <GuideStep number={3} title="Salta a la etapa que quieras">
        <View style={[styles.lip, { backgroundColor: card.lip }]}>
          <View style={[styles.face, { backgroundColor: card.face }]}>
            <StageCardHeader stage={STAGE} forward color={card.onFace} />
          </View>
        </View>
        <Callout point="up" side="left" inset={spacing.xl}>
          En la Ruta, tócala para ver todas. Nada está bloqueado.
        </Callout>
      </GuideStep>
    </GuideScreen>
  );
}

const styles = StyleSheet.create({
  nodes: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  lip: {
    paddingBottom: elevation.buttonLip,
    borderRadius: radii.lg,
  },
  face: {
    borderRadius: radii.lg,
    overflow: 'hidden',
  },
});
