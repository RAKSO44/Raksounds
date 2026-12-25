import { PushButtonTone } from '@/shared/design-system';

/**
 * Color de cada etapa de la ruta: su tarjeta, sus nodos y los botones de sus
 * módulos. Nunca el morado de marca (es el de la cabecera, y la tarjeta se
 * confundiría con ella) ni el dorado (es el color del progreso). Ninguna
 * etapa repite color: una etapa nueva necesita un tono nuevo en esta lista.
 *
 * Las etapas del mismo tema van en la misma familia: las dos de ritmo en
 * azules; acordes y armonía, en rosas.
 */
const STAGE_TONES: readonly PushButtonTone[] = [
  'accentAlt', // Introducción
  'secondary', // Ritmo
  'success', // La escala mayor
  'accentCocoa', // Intervalos y escalas
  'accentIndigo', // Más ritmo
  'accent', // Acordes y arpegios
  'accentRaspberry', // Armonía
  'accentCyan', // Lectura de partituras
];

/** Las etapas empiezan en 0 (Introducción). */
export function stageTone(stageNumber: number): PushButtonTone {
  return STAGE_TONES[stageNumber % STAGE_TONES.length] ?? 'secondary';
}
