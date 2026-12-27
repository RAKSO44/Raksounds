import { ReactElement } from 'react';
import Svg, { Circle, G, Path, Rect } from 'react-native-svg';

import { controls, useTheme } from '@/shared/theme';

/**
 * Los íconos propios de la app: pestañas, cabeceras y Configuración. Todos
 * siguen el mismo dibujo —formas llenas y redondas, dos tonos del mismo color
 * y un solo detalle que los distingue— en un lienzo de 40. Llevan color
 * siempre, estén o no elegidos.
 */
const VIEW = 40;

export interface AppIconProps {
  size?: number;
}

export type AppIcon = (props: AppIconProps) => ReactElement;

/** La ruta de aprendizaje: un mapa plegado con su camino y su meta. */
export function MapIcon({ size = controls.appIconSize }: AppIconProps) {
  const { colors } = useTheme();
  return (
    <Svg width={size} height={size} viewBox={`0 0 ${VIEW} ${VIEW}`}>
      <G strokeLinejoin="round" strokeWidth={3}>
        <Path d="M5 13 L15 9 L15 32 L5 36 Z" fill={colors.success} stroke={colors.success} />
        <Path d="M25 13 L35 9 L35 32 L25 36 Z" fill={colors.success} stroke={colors.success} />
        <Path
          d="M15 9 L25 13 L25 36 L15 32 Z"
          fill={colors.successShadow}
          stroke={colors.successShadow}
        />
      </G>
      <Path
        d="M9 29 C13 22 17 31 25 26"
        stroke={colors.warning}
        strokeWidth={3.5}
        strokeLinecap="round"
        fill="none"
      />
      <Path
        d="M27 24 C22 17 19 14 19 10.5 A8 8 0 0 1 35 10.5 C35 14 32 17 27 24 Z"
        fill={colors.danger}
      />
      <Circle cx={27} cy={10.5} r={3.2} fill={colors.textOnBrand} />
    </Svg>
  );
}

/** La Librería: un libro de escalas, con una corchea en la tapa. */
export function BookIcon({ size = controls.appIconSize }: AppIconProps) {
  const { colors } = useTheme();
  return (
    <Svg width={size} height={size} viewBox={`0 0 ${VIEW} ${VIEW}`}>
      <Rect x={6} y={4} width={28} height={33} rx={5} fill={colors.iconOrangeShade} />
      <Rect x={10} y={28} width={22} height={6} rx={2} fill={colors.metronomeScale} />
      <Path d="M11 4 H29 A5 5 0 0 1 34 9 V29 H11 Z" fill={colors.iconOrange} />
      <Path
        d="M20 22 V10 C21 13.5 26.5 13 25.5 18"
        stroke={colors.textOnBrand}
        strokeWidth={2.8}
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
      <Circle cx={17.8} cy={22} r={3.6} fill={colors.textOnBrand} />
    </Svg>
  );
}

/** Los Ejercicios: unos audífonos. */
export function HeadphonesIcon({ size = controls.appIconSize }: AppIconProps) {
  const { colors } = useTheme();
  return (
    <Svg width={size} height={size} viewBox={`0 0 ${VIEW} ${VIEW}`}>
      <Path
        d="M8 25 V19 A12 12 0 0 1 32 19 V25"
        stroke={colors.secondaryShadow}
        strokeWidth={5}
        strokeLinecap="round"
        fill="none"
      />
      <Rect x={3} y={20} width={12} height={16} rx={5} fill={colors.secondary} />
      <Rect x={25} y={20} width={12} height={16} rx={5} fill={colors.secondary} />
      <Rect x={6} y={24} width={3} height={7} rx={1.5} fill={colors.progressShine} />
      <Rect x={28} y={24} width={3} height={7} rx={1.5} fill={colors.progressShine} />
    </Svg>
  );
}

const GEAR_TEETH = [0, 45, 90, 135];
const GEAR_LIP = 2.5;

/** Configuración: un engranaje de acero, con el hueco del eje. */
export function GearIcon({ size = controls.appIconSize }: AppIconProps) {
  const { colors } = useTheme();
  const gear = (color: string) => (
    <>
      {GEAR_TEETH.map((angle) => (
        <Rect
          key={angle}
          x={16}
          y={2.5}
          width={8}
          height={32}
          rx={2}
          fill={color}
          transform={`rotate(${angle} 20 18.5)`}
        />
      ))}
      <Circle cx={20} cy={18.5} r={12.5} fill={color} />
    </>
  );
  return (
    <Svg width={size} height={size} viewBox={`0 0 ${VIEW} ${VIEW}`}>
      <G transform={`translate(0 ${GEAR_LIP})`}>{gear(colors.iconSteelShade)}</G>
      {gear(colors.iconSteel)}
      <Circle cx={20} cy={18.5} r={6} fill={colors.iconSteelShade} />
      <Circle cx={20} cy={19.5} r={5} fill={colors.brandShadow} />
    </Svg>
  );
}

/** Dónde se aprende cada cosa: una brújula que apunta a la ruta. */
export function CompassIcon({ size = controls.appIconSize }: AppIconProps) {
  const { colors } = useTheme();
  return (
    <Svg width={size} height={size} viewBox={`0 0 ${VIEW} ${VIEW}`}>
      <Circle cx={20} cy={21.5} r={16} fill={colors.iconOrangeShade} />
      <Circle cx={20} cy={18.5} r={16} fill={colors.iconOrange} />
      <Circle cx={20} cy={18.5} r={11.5} fill={colors.metronomeScale} />
      <G transform="rotate(40 20 18.5)" strokeLinejoin="round" strokeWidth={1.5}>
        <Path d="M20 9 L23.6 18.5 H16.4 Z" fill={colors.danger} stroke={colors.danger} />
        <Path
          d="M20 28 L16.4 18.5 H23.6 Z"
          fill={colors.iconSteelShade}
          stroke={colors.iconSteelShade}
        />
      </G>
      <Circle cx={20} cy={18.5} r={2} fill={colors.metronomeScale} />
    </Svg>
  );
}

const STAT_BARS = [
  { x: 4, top: 22 },
  { x: 15.5, top: 13 },
  { x: 27, top: 4 },
] as const;
const STAT_BAR_BOTTOM = 34;

/** Las estadísticas: tres barras que suben, con su labio. */
export function StatsIcon({ size = controls.appIconSize }: AppIconProps) {
  const { colors } = useTheme();
  return (
    <Svg width={size} height={size} viewBox={`0 0 ${VIEW} ${VIEW}`}>
      {STAT_BARS.map(({ x, top }) => (
        <G key={x}>
          <Rect
            x={x}
            y={top + 2.5}
            width={9}
            height={STAT_BAR_BOTTOM - top}
            rx={3.5}
            fill={colors.brandShadow}
          />
          <Rect
            x={x}
            y={top}
            width={9}
            height={STAT_BAR_BOTTOM - top}
            rx={3.5}
            fill={colors.brand}
          />
          <Rect
            x={x + 2}
            y={top + 3}
            width={2.5}
            height={5}
            rx={1.25}
            fill={colors.progressShine}
          />
        </G>
      ))}
    </Svg>
  );
}

/** El perfil: una persona. Plana, sin el segundo tono de los demás (pedido del usuario). */
export function ProfileIcon({ size = controls.appIconSize }: AppIconProps) {
  const { colors } = useTheme();
  return (
    <Svg width={size} height={size} viewBox={`0 0 ${VIEW} ${VIEW}`}>
      <Path
        d="M5 35 A15 11 0 0 1 35 35 Z"
        fill={colors.accent}
        stroke={colors.accent}
        strokeWidth={2}
        strokeLinejoin="round"
      />
      <Circle cx={20} cy={12} r={9.5} fill={colors.accent} />
      <Path
        d="M16 13.5 A4.5 4.5 0 0 0 24 13.5"
        stroke={colors.textOnBrand}
        strokeWidth={2.4}
        strokeLinecap="round"
        fill="none"
      />
    </Svg>
  );
}
