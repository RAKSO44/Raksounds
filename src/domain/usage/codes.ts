import { IntervalId } from '../ear-training';
import { NoteName, pitchClassOf, ScaleType } from '../music-theory';
import { ChordFunction, SonorityId } from '../singing';

/**
 * El `Codigo` de cada catálogo musical. Publicados: no se cambian. Un test
 * comprueba que todos están en las migraciones.
 */

export const INTERVAL_CODES = {
  P1: 'Unisono',
  m2: 'SegundaMenor',
  M2: 'SegundaMayor',
  m3: 'TerceraMenor',
  M3: 'TerceraMayor',
  P4: 'CuartaJusta',
  TT: 'Tritono',
  P5: 'QuintaJusta',
  m6: 'SextaMenor',
  M6: 'SextaMayor',
  m7: 'SeptimaMenor',
  M7: 'SeptimaMayor',
  P8: 'OctavaJusta',
} as const satisfies Record<IntervalId, string>;
export type IntervalCode = (typeof INTERVAL_CODES)[IntervalId];

export const SONORITY_CODES = {
  single: 'NotaSola',
  dyadMajorThird: 'DiadaTerceraMayor',
  dyadMinorThird: 'DiadaTerceraMenor',
  dyadFifth: 'DiadaQuinta',
  majorTriad: 'TriadaMayor',
  minorTriad: 'TriadaMenor',
  majorSeventh: 'SeptimaMayor',
  minorSeventh: 'SeptimaMenor',
  dominantSeventh: 'SeptimaDominante',
} as const satisfies Record<SonorityId, string>;
export type SonorityCode = (typeof SONORITY_CODES)[SonorityId];

export const CHORD_FUNCTION_CODES = {
  root: 'Fundamental',
  third: 'Tercera',
  fifth: 'Quinta',
  seventh: 'Septima',
} as const satisfies Record<ChordFunction, string>;
export type ChordFunctionCode = (typeof CHORD_FUNCTION_CODES)[ChordFunction];

export const SCALE_CODES = {
  major: 'EscalaMayorNatural',
  majorArpeggio: 'ArpegioMayor',
  harmonicMajor: 'EscalaMayorArmonica',
  melodicMajor: 'EscalaMayorMelodica',
  naturalMinor: 'EscalaMenorNatural',
  minorArpeggio: 'ArpegioMenor',
  harmonicMinor: 'EscalaMenorArmonica',
  melodicMinor: 'EscalaMenorMelodica',
} as const satisfies Record<ScaleType, string>;
export type ScaleCode = (typeof SCALE_CODES)[ScaleType];

/** Por altura (0 = Do), con el nombre de las 12 notas base de la app. */
export const NOTE_CODES = [
  'Do',
  'DoSostenido',
  'Re',
  'MiBemol',
  'Mi',
  'Fa',
  'FaSostenido',
  'Sol',
  'LaBemol',
  'La',
  'SiBemol',
  'Si',
] as const;
export type NoteCode = (typeof NOTE_CODES)[number];

export const noteCode = (note: NoteName): NoteCode => NOTE_CODES[pitchClassOf(note)];
