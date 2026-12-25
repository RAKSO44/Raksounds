/**
 * La curva de salida de la app: arranca rápido y frena al llegar, igual que
 * `Easing.out(Easing.cubic)`, pero sin valores anteriores al inicio.
 *
 * `withTiming` puede recibir un tiempo NEGATIVO en su primer fotograma: se
 * inicia con la hora actual y el fotograma siguiente trae la del refresco de
 * pantalla, algo anterior. Con la curva de Reanimated eso daba un salto hacia
 * atrás: la hoja de corrección subía antes de bajar, y la barra de progreso,
 * que en el primer ejercicio parte de 0, recibía un ancho negativo y se veía
 * llena un instante.
 */
export function easeOut(progress: number): number {
  'worklet';
  return 1 - (1 - Math.max(0, progress)) ** 3;
}
