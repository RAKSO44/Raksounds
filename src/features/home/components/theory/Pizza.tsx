import { useEffect, useRef } from 'react';
import Animated, {
  Easing,
  SharedValue,
  useAnimatedProps,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Circle, Ellipse, G, Line, Path } from 'react-native-svg';

import { controls, motion, useTheme } from '@/shared/theme';

/** Todo se dibuja en una caja de 100 con la pizza centrada. */
const C = 50;
const CRUST = 45;
const SAUCE = 39;
const CHEESE = 36.5;
/** Lo que la pizza se levanta sobre su labio (el relieve de los botones). */
const LIP = 2.5;
/** Radio del velo: cubre corteza y labio (el labio baja `LIP` desde el centro). */
const VEIL = CRUST + LIP + 1;
/** La pizza más fina que se corta: en 16 (la semicorchea). Cada corte posible es uno de estos. */
const MAX_SLICES = 16;
const CUTS = Array.from({ length: MAX_SLICES }, (_, index) => index);

/** Pepperonis repartidos a mano: se ven "al azar" pero siempre iguales. */
const PEPPERONI: readonly { x: number; y: number; r: number }[] = [
  { x: 38, y: 30, r: 5.5 },
  { x: 62, y: 28, r: 5 },
  { x: 27, y: 50, r: 5 },
  { x: 50, y: 46, r: 5.5 },
  { x: 72, y: 47, r: 5.5 },
  { x: 37, y: 68, r: 5.5 },
  { x: 60, y: 66, r: 5 },
  { x: 50, y: 78, r: 4 },
];
const BASIL: readonly { x: number; y: number; angle: number }[] = [
  { x: 50, y: 25, angle: 20 },
  { x: 25, y: 38, angle: -40 },
  { x: 76, y: 62, angle: 60 },
  { x: 25, y: 64, angle: 10 },
  { x: 62, y: 39, angle: -70 },
  { x: 46, y: 60, angle: 45 },
];

const AnimatedPath = Animated.createAnimatedComponent(Path);
const AnimatedLine = Animated.createAnimatedComponent(Line);

/** Punto del borde a `turn` vueltas desde las 12, girando hacia la izquierda. */
function edgePoint(turn: number, radius: number): { x: number; y: number } {
  'worklet';
  const angle = Math.PI / 2 + turn * 2 * Math.PI;
  return { x: C + radius * Math.cos(angle), y: C - radius * Math.sin(angle) };
}

/** La porción `fraction` de un círculo, desde las 12 hacia la izquierda. */
function slicePath(fraction: number, radius: number): string {
  'worklet';
  if (fraction >= 0.999) {
    // Entera: un círculo (un arco de inicio a fin igual no dibuja nada).
    return `M${C - radius} ${C} a${radius} ${radius} 0 1 0 ${radius * 2} 0 a${radius} ${radius} 0 1 0 ${-radius * 2} 0 Z`;
  }
  const start = edgePoint(0, radius);
  const end = edgePoint(fraction, radius);
  const large = fraction > 0.5 ? 1 : 0;
  // sweep 0: en pantalla (y hacia abajo), hacia la izquierda es antihorario.
  return `M${C} ${C} L${start.x} ${start.y} A${radius} ${radius} 0 ${large} 0 ${end.x} ${end.y} Z`;
}

/**
 * Lo que queda FUERA de la porción `fraction`: de donde acaba la porción
 * (hacia la izquierda) hasta volver a las 12.
 */
function restPath(fraction: number, radius: number): string {
  'worklet';
  if (fraction >= 0.999) return 'M0 0';
  if (fraction <= 0.001) return slicePath(1, radius);
  const start = edgePoint(fraction, radius);
  const end = edgePoint(1, radius);
  const large = 1 - fraction > 0.5 ? 1 : 0;
  return `M${C} ${C} L${start.x} ${start.y} A${radius} ${radius} 0 ${large} 0 ${end.x} ${end.y} Z`;
}

/** Si el corte `cut` (de 16 posibles) existe en una pizza de `slices` porciones. */
function hasCut(cut: number, slices: number): number {
  'worklet';
  return slices > 1 && (cut * slices) % MAX_SLICES === 0 ? 1 : 0;
}

interface PizzaProps {
  /**
   * La parte que se ve entera: 1, ½, ¼… (1/n). La pizza va cortada en n
   * porciones y el resto queda difuminado.
   */
  fraction: number;
  size?: number;
}

/**
 * Una pizza en vectores, con el labio inferior de los botones de la app: la
 * "unidad entera" de las figuras. Cortada en porciones de `fraction`, solo
 * una se ve entera, empezando a las 12 hacia la izquierda (la mitad es la
 * mitad izquierda); lo demás queda difuminado. Va sobre `colors.background`
 * (el fondo de la teoría), que es el color del velo.
 *
 * Al cambiar `fraction`, la porción entera se encoge o crece girando hasta
 * su tamaño nuevo, y los cortes que sobran se desvanecen mientras aparecen
 * los nuevos: la misma pizza se reparte de otra forma, no se cambia por otra.
 */
export function Pizza({ fraction, size = controls.pizzaSize }: PizzaProps) {
  const { colors } = useTheme();
  const slices = Math.round(1 / fraction);

  const shown = useSharedValue(fraction);
  // Los cortes pasan de los de antes a los de ahora con `progress` (0 → 1).
  const fromSlices = useSharedValue(slices);
  const toSlices = useSharedValue(slices);
  const progress = useSharedValue(1);
  const previous = useRef(slices);

  useEffect(() => {
    if (previous.current === slices) return;
    const timing = { duration: motion.portion, easing: Easing.out(Easing.cubic) };
    fromSlices.value = previous.current;
    toSlices.value = slices;
    progress.value = 0;
    progress.value = withTiming(1, timing);
    shown.value = withTiming(1 / slices, timing);
    previous.current = slices;
  }, [slices, shown, fromSlices, toSlices, progress]);

  const veilProps = useAnimatedProps(() => ({ d: restPath(shown.value, VEIL) }));

  const body = (
    <G>
      <Circle cx={C} cy={C + LIP} r={CRUST} fill={colors.pizzaCrustShadow} />
      <Circle cx={C} cy={C} r={CRUST} fill={colors.pizzaCrust} />
      <Circle cx={C} cy={C} r={SAUCE} fill={colors.pizzaSauce} />
      <Circle cx={C} cy={C} r={CHEESE} fill={colors.pizzaCheese} />
      {PEPPERONI.map(({ x, y, r }) => (
        <G key={`${x}-${y}`}>
          <Circle cx={x} cy={y} r={r} fill={colors.pizzaPepperoni} />
          <Circle cx={x - r * 0.3} cy={y - r * 0.3} r={r * 0.3} fill={colors.appleShine} />
        </G>
      ))}
      {BASIL.map(({ x, y, angle }) => (
        <Ellipse
          key={`${x}-${y}`}
          cx={x}
          cy={y}
          rx={3.2}
          ry={1.6}
          transform={`rotate(${angle} ${x} ${y})`}
          fill={colors.pizzaBasil}
        />
      ))}
    </G>
  );

  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      accessibilityLabel={
        slices === 1 ? 'Una pizza entera' : `Una porción de una pizza cortada en ${slices}`
      }
    >
      {body}
      {/*
       * Lo que no es la porción queda difuminado con un velo del color del
       * fondo encima, no recortando la pizza: en Android un ClipPath no se
       * vuelve a dibujar cuando su forma cambia por una prop animada, y la
       * porción se quedaba con el tamaño de la primera figura.
       */}
      <AnimatedPath
        animatedProps={veilProps}
        fill={colors.background}
        opacity={1 - controls.pizzaFadedOpacity}
      />
      {/* Los cortes, del centro al borde de la corteza. */}
      {CUTS.map((cut) => (
        <Cut
          key={cut}
          cut={cut}
          color={colors.pizzaCrustShadow}
          fromSlices={fromSlices}
          toSlices={toSlices}
          progress={progress}
        />
      ))}
    </Svg>
  );
}

interface CutProps {
  cut: number;
  color: string;
  fromSlices: SharedValue<number>;
  toSlices: SharedValue<number>;
  progress: SharedValue<number>;
}

/** Un corte posible de la pizza: aparece o se desvanece según en cuántas se corte. */
function Cut({ cut, color, fromSlices, toSlices, progress }: CutProps) {
  const edge = edgePoint(cut / MAX_SLICES, CRUST);
  const animatedProps = useAnimatedProps(() => ({
    opacity:
      hasCut(cut, fromSlices.value) * (1 - progress.value) +
      hasCut(cut, toSlices.value) * progress.value,
  }));
  return (
    <AnimatedLine
      animatedProps={animatedProps}
      x1={C}
      y1={C}
      x2={edge.x}
      y2={edge.y}
      stroke={color}
      strokeWidth={1.4}
      strokeLinecap="round"
    />
  );
}
