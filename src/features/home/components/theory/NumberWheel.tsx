import { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  Easing,
  interpolate,
  SharedValue,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { hapticTick } from '@/shared/haptics';
import { controls, motion, typography, useTheme } from '@/shared/theme';

interface NumberWheelProps {
  values: readonly number[];
  value: number;
  onChange: (value: number) => void;
  /** El color del número elegido. */
  color: string;
  /**
   * De qué lado asoma el vecino: el numerador asoma arriba y el denominador
   * abajo, para que los dos elegidos queden juntos como en un 3/4.
   */
  peek: 'above' | 'below';
  /** Qué elige, para el lector de pantalla ("Pulsos por compás"). */
  accessibilityLabel: string;
}

const ROW = controls.numberWheelRow;
const PEEK = controls.numberWheelPeek;
/** Al soltar, se asienta en su número con una salida suave (sin rebote). */
const SETTLE = { duration: motion.enter, easing: Easing.out(Easing.cubic) };

/**
 * Un número del indicador de compás que gira como una rueda (la hora del
 * iPhone): se arrastra arriba o abajo, vibra al pasar por cada número y, al
 * soltar, se asienta en el más cercano. Sin caja: el elegido se ve como el
 * número escrito del indicador, y solo asoma, tenue y cortado, el vecino del
 * lado de afuera (tocarlo también lo elige). Nada cambia de tamaño: los
 * números solo se desplazan y se atenúan.
 */
export function NumberWheel({
  values,
  value,
  onChange,
  color,
  peek,
  accessibilityLabel,
}: NumberWheelProps) {
  const { colors } = useTheme();
  const index = Math.max(0, values.indexOf(value));
  const last = values.length - 1;
  // Desplazamiento de la columna, en filas: con 2, el tercer número queda en el medio.
  const offset = useSharedValue(index);
  // El número elegido y desde cuál empezó el arrastre: los leen los callbacks del gesto.
  const shown = useSharedValue(index);
  const dragFrom = useSharedValue(index);

  const gesture = useMemo(() => {
    const select = (next: number) => {
      if (next === shown.value) return;
      // eslint-disable-next-line react-hooks/immutability -- mutar .value es la API de shared values de reanimated
      shown.value = next;
      hapticTick();
      onChange(values[next]);
    };
    const settle = (next: number) => {
      // eslint-disable-next-line react-hooks/immutability -- mutar .value es la API de shared values de reanimated
      offset.value = withTiming(next, SETTLE);
      select(next);
    };
    const pan = Gesture.Pan()
      .runOnJS(true)
      .activeOffsetY([-4, 4])
      .onStart(() => {
        // eslint-disable-next-line react-hooks/immutability -- mutar .value es la API de shared values de reanimated
        dragFrom.value = shown.value;
      })
      .onUpdate((event) => {
        const position = Math.min(last, Math.max(0, dragFrom.value - event.translationY / ROW));
        // eslint-disable-next-line react-hooks/immutability -- mutar .value es la API de shared values de reanimated
        offset.value = position;
        select(Math.round(position));
      })
      .onEnd(() => settle(shown.value));
    // Tocar el vecino que asoma lo elige.
    const tap = Gesture.Tap()
      .runOnJS(true)
      .onEnd((event) => {
        if (peek === 'above' && event.y < PEEK) settle(Math.max(0, shown.value - 1));
        else if (peek === 'below' && event.y > ROW) settle(Math.min(last, shown.value + 1));
      });
    return Gesture.Race(pan, tap);
  }, [last, offset, shown, dragFrom, onChange, values, peek]);

  // Con lector de pantalla: subir o bajar de a uno.
  const step = (delta: number) => {
    const next = Math.min(last, Math.max(0, shown.value + delta));
    // eslint-disable-next-line react-hooks/immutability -- mutar .value es la API de shared values de reanimated
    offset.value = withTiming(next, SETTLE);
    if (next === shown.value) return;
    // eslint-disable-next-line react-hooks/immutability -- mutar .value es la API de shared values de reanimated
    shown.value = next;
    onChange(values[next]);
  };

  // Dónde queda la fila del elegido dentro de la ventana.
  const selectedTop = peek === 'above' ? PEEK : 0;
  const columnStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: selectedTop - offset.value * ROW }],
  }));

  return (
    <GestureDetector gesture={gesture}>
      <View
        accessible
        accessibilityRole="adjustable"
        accessibilityLabel={accessibilityLabel}
        accessibilityValue={{ text: String(value) }}
        accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
        onAccessibilityAction={(event) =>
          step(event.nativeEvent.actionName === 'increment' ? 1 : -1)
        }
        style={styles.wheel}
      >
        <Animated.View style={columnStyle}>
          {values.map((option, position) => (
            <WheelNumber
              key={option}
              label={String(option)}
              position={position}
              offset={offset}
              color={position === index ? color : colors.textSecondary}
            />
          ))}
        </Animated.View>
      </View>
    </GestureDetector>
  );
}

interface WheelNumberProps {
  label: string;
  position: number;
  offset: SharedValue<number>;
  color: string;
}

/** Un número de la rueda: entero en el medio, tenue a medida que se aleja. */
function WheelNumber({ label, position, offset, color }: WheelNumberProps) {
  const style = useAnimatedStyle(() => ({
    opacity: interpolate(Math.abs(position - offset.value), [0, 1, 2], [1, 0.3, 0], 'clamp'),
  }));
  return (
    <Animated.View style={[styles.row, style]}>
      <Text style={[styles.number, { color }]}>{label}</Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wheel: {
    width: controls.numberWheelWidth,
    height: ROW + PEEK,
    overflow: 'hidden',
  },
  row: {
    height: ROW,
    alignItems: 'center',
    justifyContent: 'center',
  },
  number: {
    ...typography.signatureWheel,
    flexShrink: 0,
  },
});
