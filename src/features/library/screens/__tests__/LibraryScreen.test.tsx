import { ReactNode } from 'react';
import { render, screen, userEvent } from '@testing-library/react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { useSettingsStore } from '@/shared/settings';
import { ThemeProvider } from '@/shared/theme';
import { storedUsage } from '@/shared/usage';

import { LibraryGuideScreen } from '../LibraryGuideScreen';
import { LibraryScreen } from '../LibraryScreen';

const mockPush = jest.fn();
jest.mock('expo-router', () => ({
  useNavigation: () => ({ isFocused: () => true }),
  useRouter: () => ({ push: mockPush, back: jest.fn() }),
}));

// Se mockea solo la frontera nativa: el flujo UI → dominio → IAudioPlayer es real.
const mockNoteOn = jest.fn<number, [number]>();
const mockNoteOff = jest.fn();
jest.mock('@/infrastructure/audio/PianoSamplerPlayer', () => ({
  createPianoSamplerPlayer: () => ({
    load: jest.fn().mockResolvedValue(undefined),
    noteOn: (midi: number) => mockNoteOn(midi),
    noteOff: (handle: number) => mockNoteOff(handle),
    stopAll: jest.fn(),
    unload: jest.fn().mockResolvedValue(undefined),
  }),
}));

// Providers de app (tema + safe area) que la pantalla necesita para renderizar.
function Providers({ children }: { children: ReactNode }) {
  return (
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 320, height: 640 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <ThemeProvider>{children}</ThemeProvider>
    </SafeAreaProvider>
  );
}

const renderScreen = () => render(<LibraryScreen />, { wrapper: Providers });

let nextVoice = 0;
beforeEach(() => {
  // Con la octava visible los labels (C4, E♭4…) son únicos y no chocan con los
  // botones del selector de nota base (C, E♭…). El default real (oculta) se
  // cubre en su propio test.
  useSettingsStore.setState({ showOctave: true });
  nextVoice = 0;
  mockNoteOn.mockReset();
  // Cada nota iniciada devuelve una voz distinta, como el motor real.
  mockNoteOn.mockImplementation(() => {
    nextVoice += 1;
    return nextVoice;
  });
  mockNoteOff.mockClear();
});

describe('LibraryScreen', () => {
  it('el engranaje abre la configuración', async () => {
    const user = userEvent.setup();
    await renderScreen();
    await user.press(screen.getByLabelText('Configuración'));
    expect(mockPush).toHaveBeenCalledWith('/settings');
  });

  it('la cabecera abre su guía', async () => {
    await renderScreen();
    await userEvent.press(screen.getByLabelText('Cómo funciona la Librería'));
    expect(mockPush).toHaveBeenCalledWith('/guide/library');
  });

  it('la guía suena, pero no cuenta como práctica', async () => {
    const before = JSON.stringify(storedUsage('scale'));
    await render(<LibraryGuideScreen />, { wrapper: Providers });
    await userEvent.press(screen.getByLabelText('Nota E'));
    expect(mockNoteOn).toHaveBeenCalledWith(64);
    expect(JSON.stringify(storedUsage('scale'))).toBe(before);
  });

  it('muestra por defecto la escala de C mayor', async () => {
    // Desde RNTL v14, render es asíncrono
    await renderScreen();

    expect(screen.getByText('Librería')).toBeOnTheScreen();
    for (const note of ['C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4']) {
      expect(screen.getByText(note)).toBeOnTheScreen();
    }
  });

  it('por defecto la octava está oculta: las notas no llevan número', async () => {
    useSettingsStore.setState({ showOctave: false });
    await renderScreen();

    expect(screen.queryByText('C4')).not.toBeOnTheScreen();
    // 'C' aparece en el selector de nota base Y como grado de la escala.
    expect(screen.getAllByText('C').length).toBeGreaterThan(1);
    expect(screen.getAllByText('D').length).toBeGreaterThan(1);
  });

  it('al tocar un grado suena su altura MIDI', async () => {
    const user = userEvent.setup();
    await renderScreen();

    await user.press(screen.getByText('E4'));

    expect(mockNoteOn).toHaveBeenCalledWith(64);
  });

  it('al soltar el grado se libera la MISMA voz que se inició', async () => {
    const user = userEvent.setup();
    await renderScreen();

    await user.press(screen.getByText('E4'));

    // La voz devuelta por noteOn es la que debe soltarse: si se soltara otra
    // (o la altura MIDI), una tecla apagaría la nota de otra tecla.
    expect(mockNoteOff).toHaveBeenCalledWith(mockNoteOn.mock.results[0].value);
  });

  it('varias teclas suenan a la vez: cada una libera solo su voz', async () => {
    const user = userEvent.setup();
    await renderScreen();

    await user.press(screen.getByText('C4'));
    await user.press(screen.getByText('G4'));

    const [firstVoice, secondVoice] = mockNoteOn.mock.results.map((r) => r.value);
    expect(firstVoice).not.toBe(secondVoice);
    expect(mockNoteOff.mock.calls).toEqual([[firstVoice], [secondVoice]]);
  });

  it('cambiar la nota base recalcula la escala con el deletreo correcto', async () => {
    const user = userEvent.setup();
    await renderScreen();

    await user.press(screen.getByText('E♭'));

    // E♭ mayor: bemoles, no sostenidos
    for (const note of ['E♭4', 'F4', 'G4', 'A♭4', 'B♭4', 'C5', 'D5']) {
      expect(screen.getByText(note)).toBeOnTheScreen();
    }
  });

  it('elegir Menor → Arpegio muestra el arpegio menor de 4 grados', async () => {
    const user = userEvent.setup();
    await renderScreen();

    await user.press(screen.getByText('Menor'));
    await user.press(screen.getByText('Arpegio menor'));

    for (const note of ['C4', 'E♭4', 'G4', 'C5']) {
      expect(screen.getByText(note)).toBeOnTheScreen();
    }
    // La octava repetida del arpegio suena una octava arriba
    await user.press(screen.getByText('C5'));
    expect(mockNoteOn).toHaveBeenCalledWith(72);
  });

  it('los botones llevan el número del grado: el arpegio es 1, 3, 5, 8', async () => {
    const user = userEvent.setup();
    await renderScreen();
    const numbers = () => screen.getAllByText(/^[1-8]$/).map((node) => node.props.children);

    expect(numbers()).toEqual(['1', '2', '3', '4', '5', '6', '7', '8']);
    await user.press(screen.getByText('Arpegio mayor'));
    expect(numbers()).toEqual(['1', '3', '5', '8']);
  });

  it('combinación completa: A + Mayor + Arpegio = arpegio mayor de A', async () => {
    const user = userEvent.setup();
    await renderScreen();

    // La primera "A" es la del selector de nota base (la otra, la ficha de su tecla).
    await user.press(screen.getAllByText('A')[0]);
    // La familia Mayor ya está activa por defecto; su arpegio es el mayor.
    await user.press(screen.getByText('Arpegio mayor'));

    for (const note of ['A4', 'C♯5', 'E5', 'A5']) {
      expect(screen.getByText(note)).toBeOnTheScreen();
    }
  });

  it('cada familia ofrece natural, arpegio, armónica y melódica', async () => {
    const user = userEvent.setup();
    await renderScreen();

    for (const label of [
      'Escala natural mayor',
      'Arpegio mayor',
      'Escala armónica mayor',
      'Escala melódica mayor',
    ]) {
      expect(screen.getByText(label)).toBeOnTheScreen();
    }
    // C mayor melódica: 6.º y 7.º bajados
    await user.press(screen.getByText('Escala melódica mayor'));
    for (const note of ['A♭4', 'B♭4']) {
      expect(screen.getByText(note)).toBeOnTheScreen();
    }

    await user.press(screen.getByText('Menor'));
    for (const label of [
      'Escala natural menor',
      'Arpegio menor',
      'Escala armónica menor',
      'Escala melódica menor',
    ]) {
      expect(screen.getByText(label)).toBeOnTheScreen();
    }
  });

  it('el piano va de la tónica a su octava, resalta la escala y todas sus teclas suenan', async () => {
    const user = userEvent.setup();
    await renderScreen();

    // C mayor: C4–C5, con 8 teclas de la escala (la octava incluida); la
    // tónica y su octava se marcan aparte.
    expect(screen.getAllByLabelText(/^Tecla .*, (tónica|de la escala)$/)).toHaveLength(8);
    expect(screen.getAllByLabelText('Tecla C, tónica')).toHaveLength(2);
    expect(screen.getByLabelText('Tecla C♯')).toBeOnTheScreen();

    await user.press(screen.getByLabelText('Tecla C♯'));
    expect(mockNoteOn).toHaveBeenCalledWith(61);

    // Con el arpegio solo se resaltan sus 4 notas.
    await user.press(screen.getByText('Arpegio mayor'));
    expect(screen.getAllByLabelText(/^Tecla .*, (tónica|de la escala)$/)).toHaveLength(4);
  });
});

it('guarda qué escala se practica y cuántas notas suenan', async () => {
  const user = userEvent.setup();
  await renderScreen();
  await user.press(screen.getByText('E♭'));
  const before = storedUsage('scale').length;
  await user.press(screen.getByText('E♭4'));
  await user.press(screen.getByText('F4'));
  const saved = storedUsage('scale').filter(({ root }) => root === 'MiBemol');
  expect(storedUsage('scale')).toHaveLength(before + 1);
  expect(saved.at(-1)).toMatchObject({ scale: 'EscalaMayorNatural', notes: 2 });
});
