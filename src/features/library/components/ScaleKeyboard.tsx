import { memo, useCallback, useMemo, useState } from 'react';
import { LayoutChangeEvent, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { GestureDetector } from 'react-native-gesture-handler';
import { useSharedValue } from 'react-native-reanimated';

import {
  formatNoteName,
  KeyboardKey,
  KeyboardLayout,
  midiPitchClass,
  ScaleDegree,
  spellPitchClass,
} from '@/domain/music-theory';
import { createPressGesture, PianoKeyBody, SCROLL_TOUCH_ACTION } from '@/shared/design-system';
import { hapticPressIn } from '@/shared/haptics';
import { controls, radii, spacing, typography, useTheme } from '@/shared/theme';

interface ScaleKeyboardProps {
  layout: KeyboardLayout;
  /** Los grados de la escala: sus teclas van en morado suave. */
  degrees: readonly ScaleDegree[];
  disabled: boolean;
  onPressKey: (midi: number) => void;
  onReleaseKey: (midi: number) => void;
}

/**
 * El piano bajo los botones de la escala: de la tónica a su octava. Las teclas
 * conservan su color de piano y cada nota de la escala lleva una ficha con su
 * nombre (la tónica en morado entero), como en los diagramas de escalas: se
 * lee qué notas son sin que el teclado deje de parecer un teclado. TODAS suenan (también las que no son de la
 * escala), con el mismo relieve y snap que un `PushButton`, y un arrastre que
 * empieza sobre una tecla sigue haciendo scroll.
 */
export function ScaleKeyboard({
  layout,
  degrees,
  disabled,
  onPressKey,
  onReleaseKey,
}: ScaleKeyboardProps) {
  const { colors } = useTheme();
  const { width: windowWidth } = useWindowDimensions();
  const [measured, setMeasured] = useState(0);
  // Hasta medir se estima con la ventana: el piano sale en el primer fotograma.
  const available = measured > 0 ? measured : windowWidth - 2 * spacing.md;
  const unit = Math.min(available / layout.whiteKeyCount, controls.pianoWhiteKeyMaxWidth);
  const totalWidth = unit * layout.whiteKeyCount;
  // Cada tecla de la escala se nombra como la deletrea la escala (E♭, no D♯);
  // las demás, con sostenido. La tónica (y su octava) se distingue del resto.
  const scaleKeys = useMemo(() => {
    const tonic = degrees[0].midi;
    return new Map(
      degrees.map((degree): [number, ScaleKeyMark] => [
        degree.midi,
        {
          name: formatNoteName(degree.note.name),
          tonic: (degree.midi - tonic) % 12 === 0,
        },
      ]),
    );
  }, [degrees]);

  return (
    <View
      style={styles.measure}
      onLayout={(event: LayoutChangeEvent) => setMeasured(event.nativeEvent.layout.width)}
    >
      <View
        style={[styles.keyboard, { width: totalWidth, backgroundColor: colors.pianoWhiteKeyEdge }]}
      >
        {layout.keys.map((key) => (
          <PianoKey
            key={key.midi}
            pianoKey={key}
            unit={unit}
            mark={scaleKeys.get(key.midi) ?? null}
            label={
              scaleKeys.get(key.midi)?.name ??
              formatNoteName(spellPitchClass(midiPitchClass(key.midi), 'sharp'))
            }
            disabled={disabled}
            onPressIn={onPressKey}
            onPressOut={onReleaseKey}
          />
        ))}
      </View>
    </View>
  );
}

/** Lo que lleva una tecla de la escala: su nombre y si es la tónica. */
interface ScaleKeyMark {
  name: string;
  tonic: boolean;
}

interface PianoKeyProps {
  pianoKey: KeyboardKey;
  /** Píxeles de una tecla blanca. */
  unit: number;
  /** `null` si la tecla no es de la escala. */
  mark: ScaleKeyMark | null;
  label: string;
  disabled: boolean;
  onPressIn: (midi: number) => void;
  onPressOut: (midi: number) => void;
}

/** Una tecla: cara sobre labio que se hunde al pulsar, con golpe háptico. */
const PianoKey = memo(function PianoKey({
  pianoKey,
  unit,
  mark,
  label,
  disabled,
  onPressIn,
  onPressOut,
}: PianoKeyProps) {
  const { colors } = useTheme();
  const pressOffset = useSharedValue(0);
  const { midi, black } = pianoKey;

  const handlePressIn = useCallback(() => {
    // eslint-disable-next-line react-hooks/immutability -- mutar .value es la API de shared values de reanimated
    pressOffset.value = controls.pianoKeyLip;
    hapticPressIn();
    onPressIn(midi);
  }, [pressOffset, onPressIn, midi]);

  const handlePressOut = useCallback(() => {
    // eslint-disable-next-line react-hooks/immutability -- ídem
    pressOffset.value = 0;
    onPressOut(midi);
  }, [pressOffset, onPressOut, midi]);

  const gesture = useMemo(
    () =>
      createPressGesture({
        yieldsToScroll: true,
        enabled: !disabled,
        onPressIn: handlePressIn,
        onPressOut: handlePressOut,
      }),
    [disabled, handlePressIn, handlePressOut],
  );

  const height = black ? controls.pianoHeight * controls.pianoBlackKeyRatio : controls.pianoHeight;
  const width = pianoKey.width * unit;
  // La ficha cabe en la tecla (en una negra, casi de lado a lado).
  const markerSize = Math.min(controls.pianoMarkerSize, width - controls.pianoMarkerBorder * 2);

  return (
    <GestureDetector gesture={gesture} touchAction={SCROLL_TOUCH_ACTION}>
      <View
        accessible
        accessibilityRole="button"
        accessibilityLabel={
          mark === null
            ? `Tecla ${label}`
            : `Tecla ${label}, ${mark.tonic ? 'tónica' : 'de la escala'}`
        }
        accessibilityState={{ disabled }}
        onAccessibilityTap={() => {
          if (disabled) return;
          onPressIn(midi);
          onPressOut(midi);
        }}
        style={[
          styles.key,
          black ? styles.blackKey : styles.whiteKey,
          { left: pianoKey.left * unit, width, height },
        ]}
      >
        <PianoKeyBody
          pressOffset={pressOffset}
          face={black ? colors.pianoBlackKey : colors.pianoWhiteKey}
          lip={black ? colors.pianoBlackKeyEdge : colors.pianoWhiteKeyEdge}
        >
          {mark !== null && (
            <View
              style={[
                styles.marker,
                {
                  width: markerSize,
                  height: markerSize,
                  left: (width - markerSize) / 2,
                  backgroundColor: mark.tonic ? colors.pianoMarkerRoot : colors.pianoMarker,
                  borderColor: mark.tonic ? colors.pianoMarkerRoot : colors.pianoMarkerBorder,
                },
              ]}
            >
              <Text
                style={[
                  styles.markerText,
                  { color: mark.tonic ? colors.pianoMarkerRootText : colors.pianoMarkerText },
                ]}
              >
                {mark.name}
              </Text>
            </View>
          )}
        </PianoKeyBody>
      </View>
    </GestureDetector>
  );
});

const styles = StyleSheet.create({
  measure: {
    alignSelf: 'stretch',
    alignItems: 'center',
    minHeight: controls.pianoHeight,
  },
  keyboard: {
    height: controls.pianoHeight,
    borderRadius: radii.sm,
    overflow: 'hidden',
  },
  key: {
    position: 'absolute',
    top: 0,
  },
  whiteKey: {
    // Ranura entre teclas: deja ver el fondo del teclado como línea divisoria.
    borderLeftWidth: StyleSheet.hairlineWidth,
    borderRightWidth: StyleSheet.hairlineWidth,
    borderColor: 'transparent',
  },
  blackKey: {
    zIndex: 1,
  },
  marker: {
    position: 'absolute',
    bottom: controls.pianoMarkerInset,
    borderRadius: radii.pill,
    borderWidth: controls.pianoMarkerBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  markerText: {
    ...typography.pianoMarker,
    flexShrink: 0,
  },
});
