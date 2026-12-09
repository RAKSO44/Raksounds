import { ScaleFamily, ScaleType } from '@/domain/music-theory';

/** Etiquetas de UI en español. Las claves de dominio permanecen en inglés. */

export const FAMILY_LABELS: Record<ScaleFamily, string> = {
  major: 'Mayor',
  minor: 'Menor',
};

/** Etiqueta del subtipo, completa: dice la variante y el modo ("Escala armónica mayor"). */
export const SUBTYPE_LABELS: Record<ScaleType, string> = {
  major: 'Escala natural mayor',
  majorArpeggio: 'Arpegio mayor',
  harmonicMajor: 'Escala armónica mayor',
  melodicMajor: 'Escala melódica mayor',
  naturalMinor: 'Escala natural menor',
  minorArpeggio: 'Arpegio menor',
  harmonicMinor: 'Escala armónica menor',
  melodicMinor: 'Escala melódica menor',
};
