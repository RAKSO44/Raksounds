/** Instrumentos del perfil. `code` es `catalogo.T_Instrumento.Codigo`. */
export const INSTRUMENTS = [
  { code: 'Voz', name: 'Voz' },
  { code: 'Piano', name: 'Piano / teclado' },
  { code: 'GuitarraAcustica', name: 'Guitarra acústica' },
  { code: 'GuitarraElectrica', name: 'Guitarra eléctrica' },
  { code: 'Bajo', name: 'Bajo' },
  { code: 'Bateria', name: 'Batería' },
] as const;

export type InstrumentCode = (typeof INSTRUMENTS)[number]['code'];

export const isInstrumentCode = (code: string): code is InstrumentCode =>
  INSTRUMENTS.some((instrument) => instrument.code === code);
