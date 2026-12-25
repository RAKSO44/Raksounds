import { ReactNode } from 'react';
import { render, screen, userEvent } from '@testing-library/react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { SingingSummary } from '@/domain/singing';
import { ThemeProvider } from '@/shared/theme';

import { decodeSingingSummary, encodeSingingSummary } from '../../summaryParams';
import { SingingSummaryScreen } from '../SingingSummaryScreen';

const mockDismissAll = jest.fn();
const mockReplace = jest.fn();
let mockParams: Record<string, string> = {};

jest.mock('expo-router', () => ({
  useNavigation: () => ({ isFocused: () => true }),
  useRouter: () => ({
    push: jest.fn(),
    back: jest.fn(),
    dismissAll: mockDismissAll,
    replace: mockReplace,
  }),
  useLocalSearchParams: () => mockParams,
}));

const SUMMARY: SingingSummary = {
  total: 10,
  correctCount: 7,
  closeCount: 0,
  correctedCount: 2,
  accuracy: 0.7,
  averageMs: 5200,
  averageReplays: 1,
  averageCentsOff: 18.4,
  tendencyCents: -14,
  missedTargets: [
    { kind: 'chordTone', fn: 'third' },
    { kind: 'chordTone', fn: 'seventh' },
  ],
};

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

const renderScreen = () => render(<SingingSummaryScreen />, { wrapper: Providers });

beforeEach(() => {
  mockParams = { kind: 'singNote', summary: encodeSingingSummary(SUMMARY) };
  mockDismissAll.mockClear();
});

describe('SingingSummaryScreen', () => {
  it('con fallos ofrece repasarlos, aunque se corrigieran', async () => {
    const round = { kind: 'singNote', level: '3', scope: 'all' };
    mockParams = { ...round, summary: encodeSingingSummary(SUMMARY), failed: '2,9', from: '77' };
    const user = userEvent.setup();
    await renderScreen();
    await user.press(screen.getByRole('button', { name: 'Repasar 2 fallos' }));
    expect(mockReplace).toHaveBeenCalledWith({
      pathname: '/exercise/sing',
      params: { ...round, review: '2,9', from: '77' },
    });
  });

  it('el resultado de un repaso lo dice, y sin fallos no hay nada más que repasar', async () => {
    const summary = encodeSingingSummary({
      ...SUMMARY,
      total: 2,
      correctCount: 1,
      correctedCount: 1,
    });
    mockParams = { ...mockParams, summary, failed: '', reviewed: '1' };
    await renderScreen();
    expect(screen.getByText('¡Fallos resueltos!')).toBeOnTheScreen();
    expect(screen.queryByText(/^Repasar/)).toBeNull();
  });

  it('resume aciertos, afinación media y tendencia de la voz', async () => {
    await renderScreen();

    expect(screen.getByText('Entonación de notas')).toBeOnTheScreen();
    expect(screen.getByText('70%')).toBeOnTheScreen();
    expect(screen.getByText(/Corregidas al reintentar: 2/)).toBeOnTheScreen();
    expect(screen.getByText('18 cents')).toBeOnTheScreen();
    expect(screen.getByText('Desvío medio')).toBeOnTheScreen();
    expect(
      screen.getByText('Tu voz tiende a quedarse baja (14 cents de media).'),
    ).toBeOnTheScreen();
  });

  it('nombra los "casi" para que el porcentaje cuadre', async () => {
    mockParams = {
      kind: 'singNote',
      summary: encodeSingingSummary({ ...SUMMARY, correctCount: 8, closeCount: 2, accuracy: 0.9 }),
    };
    await renderScreen();

    expect(screen.getByText('90%')).toBeOnTheScreen();
    expect(screen.getByText(/8 de 10 correctas · 2 casi \(½ punto\)/)).toBeOnTheScreen();
  });

  it('lista lo que hay que repasar por función del acorde', async () => {
    await renderScreen();

    expect(screen.getByText('3ª')).toBeOnTheScreen();
    expect(screen.getByText('7ª')).toBeOnTheScreen();
  });

  it('"Continuar" cierra el resultado', async () => {
    const user = userEvent.setup();
    await renderScreen();

    await user.press(screen.getByText('Continuar'));

    expect(mockDismissAll).toHaveBeenCalled();
  });

  it('decodifica solo resúmenes bien formados', () => {
    expect(decodeSingingSummary(encodeSingingSummary(SUMMARY))).toEqual(SUMMARY);
    expect(decodeSingingSummary('{"total":"x"}')).toBeNull();
    expect(decodeSingingSummary('no es json')).toBeNull();
    expect(decodeSingingSummary(undefined)).toBeNull();
  });
});
