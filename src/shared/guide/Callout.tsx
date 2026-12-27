import { StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { controls, spacing, typography, useTheme } from '@/shared/theme';

const WIDTH = controls.guideArrowWidth;
const HEIGHT = controls.guideArrowHeight;
/** De arriba a la izquierda a abajo, con la punta a `guideArrowTipInset` de la derecha. */
const CURVE = 'M4 10 C 24 6, 38 12, 38 31';
const HEAD = 'M30 23 L 38 32 L 45 22';

interface CalloutProps {
  children: string;
  /** Hacia dónde apunta: a lo que tiene debajo o a lo que tiene encima. */
  point: 'down' | 'up';
  /** El borde desde el que se mide `inset`; el texto queda hacia el otro lado. */
  side: 'left' | 'right';
  /** Distancia de ese borde a lo señalado. */
  inset: number;
}

/** Un rótulo con una flecha curva que señala algo de la pantalla. */
export function Callout({ children, point, side, inset }: CalloutProps) {
  const { colors } = useTheme();
  const stroke = {
    stroke: colors.brandText,
    strokeWidth: controls.guideArrowStroke,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    fill: 'none',
  } as const;
  const margin = inset - controls.guideArrowTipInset;
  return (
    <View
      style={[
        styles.row,
        side === 'left' && styles.fromLeft,
        point === 'up' && styles.up,
        side === 'left' ? { marginLeft: margin } : { marginRight: margin },
      ]}
    >
      <Text
        style={[
          styles.text,
          { color: colors.textPrimary, textAlign: side === 'left' ? 'left' : 'right' },
        ]}
      >
        {children}
      </Text>
      <Svg
        width={WIDTH}
        height={HEIGHT}
        style={{
          flexShrink: 0,
          transform: [{ scaleX: side === 'left' ? -1 : 1 }, { scaleY: point === 'up' ? -1 : 1 }],
        }}
      >
        <Path d={CURVE} {...stroke} />
        <Path d={HEAD} {...stroke} />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'flex-start',
    gap: spacing.xs,
  },
  fromLeft: {
    flexDirection: 'row-reverse',
  },
  up: {
    alignItems: 'flex-end',
  },
  text: {
    ...typography.chip,
    flexShrink: 1,
  },
});
