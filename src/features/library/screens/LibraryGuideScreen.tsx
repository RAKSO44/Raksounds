import { StyleSheet, View } from 'react-native';

import { CHROMATIC_ROOTS, formatNoteName, sameNoteName, ScaleType } from '@/domain/music-theory';
import { BookIcon, GroupedOptionList, PushButton } from '@/shared/design-system';
import { Callout, GuideScreen, GuideStep } from '@/shared/guide';
import { controls, spacing } from '@/shared/theme';

import { ScaleDegreeButtons, ScaleKeyboard, SingSteps } from '../components';
import { useScalePlayer } from '../hooks/useScalePlayer';
import { SUBTYPE_LABELS } from '../labels';

/** Unas pocas, para probar: do, re, mi y sol. */
const ROOTS = CHROMATIC_ROOTS.filter((root) => ['C', 'D', 'E', 'G'].includes(formatNoteName(root)));
const TYPES: readonly ScaleType[] = ['major', 'majorArpeggio', 'naturalMinor'];
/** Del borde al centro de un botón de nota. */
const NOTE_INSET = spacing.xl;

/** Qué hay en la Librería, con una pequeña que suena. Se abre al tocar su cabecera. */
export function LibraryGuideScreen() {
  // Lo que se toca aquí es de prueba: no cuenta como práctica.
  const player = useScalePlayer({ recordsUsage: false });
  return (
    <GuideScreen
      title="Tu Librería"
      icon={<BookIcon size={controls.guideIconSize} />}
      purpose="Aprende escalas y arpegios de oído."
    >
      <GuideStep number={1} title="Elige una nota y un tipo">
        <View style={styles.roots}>
          {ROOTS.map((root) => (
            <PushButton
              key={formatNoteName(root)}
              variant="selectable"
              label={formatNoteName(root)}
              selected={sameNoteName(root, player.root)}
              yieldsToScroll
              style={styles.root}
              onPress={() => player.setRoot(root)}
            />
          ))}
        </View>
        <GroupedOptionList
          options={TYPES.map((type) => ({ key: type, label: SUBTYPE_LABELS[type] }))}
          selectedKey={player.scaleType}
          // Seguro: las claves de la lista son las de `TYPES`.
          onSelect={(key) => player.setScaleType(key as ScaleType)}
        />
      </GuideStep>

      <GuideStep number={2} title="Tócala">
        <Callout point="down" side="left" inset={NOTE_INSET}>
          Cada nota suena
        </Callout>
        <ScaleDegreeButtons
          degrees={player.scale.degrees}
          disabled={!player.ready}
          onPressDegree={player.pressDegree}
          onReleaseDegree={player.releaseDegree}
        />
        <View style={styles.piano}>
          <ScaleKeyboard
            layout={player.keyboard}
            degrees={player.scale.degrees}
            disabled={!player.ready}
            onPressKey={player.pressKey}
            onReleaseKey={player.releaseKey}
          />
        </View>
        <Callout point="up" side="left" inset={spacing.lg}>
          En morado, la nota que elegiste
        </Callout>
      </GuideStep>

      <GuideStep number={3} title="Repítela con tu voz">
        <SingSteps />
      </GuideStep>
    </GuideScreen>
  );
}

const styles = StyleSheet.create({
  roots: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  root: {
    flex: 1,
  },
  piano: {
    marginTop: spacing.sm,
  },
});
