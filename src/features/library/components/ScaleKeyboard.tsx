import { memo, useCallback, useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { GestureDetector } from 'react-native-gesture-handler';

import {
  formatNoteName,
  KeyboardKey,
  KeyboardLayout,
  midiPitchClass,
  ScaleDegree,
  spellPitchClass,
} from '@/domain/music-theory';
import {
  PianoKeyBody,
  pianoKeyFrame,
  pianoStyles,
  SCROLL_TOUCH_ACTION,
  usePianoKeyPress,
  usePianoWidth,
} from '@/shared/design-system';
import { controls, radii, typography, useTheme } from '@/shared/theme';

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
  const { unit, totalWidth, onLayout } = usePianoWidth(layout.whiteKeyCount);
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
    <View style={pianoStyles.measure} onLayout={onLayout}>
      <View
        style={[
          pianoStyles.keyboard,
          { width: totalWidth, backgroundColor: colors.pianoWhiteKeyEdge },
        ]}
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
  const { midi, black } = pianoKey;

  const { pressOffset, gesture } = usePianoKeyPress({
    enabled: !disabled,
    yieldsToScroll: true,
    onPressIn: useCallback(() => onPressIn(midi), [onPressIn, midi]),
    onPressOut: useCallback(() => onPressOut(midi), [onPressOut, midi]),
  });
  const frame = pianoKeyFrame(pianoKey, unit);
  const { width } = frame;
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
        style={[pianoStyles.key, black ? pianoStyles.blackKey : pianoStyles.whiteKey, frame]}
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
