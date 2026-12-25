import { StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { controls, typography, useTheme } from '@/shared/theme';

interface BarBracesProps {
  /** Cada compás, de barra a barra, en píxeles. */
  bars: readonly { from: number; to: number }[];
  width: number;
  /** Numera los compases ("1", "2"…) en vez de decir "un compás" en cada uno. */
  numbered?: boolean;
}

const DEPTH = controls.barBraceDepth;
const INSET = controls.barBraceInset;

/**
 * Bajo la línea, una llave por compás con "un compás" debajo: señala qué
 * pulsos van juntos en cada uno. En el morado de lo que se está enseñando.
 */
export function BarBraces({ bars, width, numbered = false }: BarBracesProps) {
  const { colors } = useTheme();

  return (
    <View style={[styles.row, { width }]}>
      <Svg width={width} height={DEPTH * 2} style={styles.svg}>
        {bars.map(({ from, to }) => (
          <Path
            key={from}
            d={bracePath(from + INSET, to - INSET)}
            stroke={colors.brandText}
            strokeWidth={controls.rhythmBarStroke}
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
        ))}
      </Svg>
      {bars.map(({ from, to }, index) => (
        <Text
          key={from}
          style={[styles.label, { left: from, width: to - from, color: colors.brandText }]}
        >
          {numbered ? index + 1 : 'un compás'}
        </Text>
      ))}
    </View>
  );
}

/** Una llave horizontal que se abre hacia arriba, con el pico en el centro. */
function bracePath(from: number, to: number): string {
  const mid = (from + to) / 2;
  const top = 1;
  const middle = DEPTH;
  const tip = DEPTH * 2 - 1;
  return [
    `M ${from} ${top}`,
    `Q ${from} ${middle} ${from + DEPTH} ${middle}`,
    `L ${mid - DEPTH} ${middle}`,
    `Q ${mid} ${middle} ${mid} ${tip}`,
    `Q ${mid} ${middle} ${mid + DEPTH} ${middle}`,
    `L ${to - DEPTH} ${middle}`,
    `Q ${to} ${middle} ${to} ${top}`,
  ].join(' ');
}

const styles = StyleSheet.create({
  row: {
    height: controls.barBracesHeight,
  },
  svg: {
    position: 'absolute',
    top: 0,
    left: 0,
  },
  label: {
    ...typography.chip,
    position: 'absolute',
    top: DEPTH * 2,
    lineHeight: controls.barBraceLabelHeight,
    textAlign: 'center',
    flexShrink: 0,
  },
});
