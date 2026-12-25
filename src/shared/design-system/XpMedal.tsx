import Svg, { Ellipse, G, Path } from 'react-native-svg';

import { useTheme } from '@/shared/theme';

/**
 * El dibujo, en unidades de un lienzo de 100 de ancho. Las esquinas redondas
 * salen de un trazo grueso del mismo color, unido en curva.
 */
const VIEW = { width: 100, height: 108 } as const;
const CORNER = 14;
const INNER_CORNER = 8;
const LIP_DROP = 8;
const OUTER = 'M50 9 L87 30 L87 70 L50 91 L13 70 L13 30 Z';
const INNER = 'M50 21 L76 36 L76 64 L50 79 L24 64 L24 36 Z';
/** Reflejo: la mitad de la cara que mira a la luz, arriba a la izquierda. */
const SHINE = 'M50 17 L20 34 L20 66 L64 25 Z';
/** La corchea grabada: plica y corchete; la cabeza es la elipse. */
const NOTE_STEM = 'M52 65 L52 31';
const NOTE_FLAG = 'M52 31 C54 41 68 41 65 55 C62 48 57 47 52 47 Z';
const NOTE_STROKE = 6;
const NOTE_DROP = 3;

interface XpMedalProps {
  /** Ancho; el alto sale de su forma. */
  size: number;
}

/**
 * La medalla de la experiencia: un hexágono dorado con el labio 3D de los
 * botones y una corchea grabada. Es EL símbolo de la XP en toda la app; no se
 * usa para otra cosa ni se sustituye por un ícono de librería.
 */
export function XpMedal({ size }: XpMedalProps) {
  const { colors } = useTheme();
  return (
    <Svg
      width={size}
      height={(size * VIEW.height) / VIEW.width}
      viewBox={`0 0 ${VIEW.width} ${VIEW.height}`}
    >
      <G strokeLinejoin="round" strokeWidth={CORNER}>
        <Path
          d={OUTER}
          transform={`translate(0 ${LIP_DROP})`}
          fill={colors.xpMedalLip}
          stroke={colors.xpMedalLip}
        />
        <Path d={OUTER} fill={colors.xpMedalRim} stroke={colors.xpMedalRim} />
      </G>
      <Path
        d={INNER}
        fill={colors.xpMedalFace}
        stroke={colors.xpMedalFace}
        strokeWidth={INNER_CORNER}
        strokeLinejoin="round"
      />
      <Path d={SHINE} fill={colors.xpMedalShine} />
      <Note color={colors.xpMedalLip} drop={NOTE_DROP} />
      <Note color={colors.xpMedalNote} drop={0} />
    </Svg>
  );
}

function Note({ color, drop }: { color: string; drop: number }) {
  return (
    <G transform={`translate(0 ${drop})`}>
      <Ellipse cx={44} cy={65} rx={11} ry={8.5} fill={color} transform="rotate(-18 44 65)" />
      <Path d={NOTE_STEM} stroke={color} strokeWidth={NOTE_STROKE} strokeLinecap="round" />
      <Path
        d={NOTE_FLAG}
        fill={color}
        stroke={color}
        strokeWidth={NOTE_STROKE / 2}
        strokeLinejoin="round"
      />
    </G>
  );
}
