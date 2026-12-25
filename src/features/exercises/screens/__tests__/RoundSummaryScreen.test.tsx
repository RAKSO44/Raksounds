import { ReactNode } from 'react';
import { render, screen, userEvent } from '@testing-library/react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { RoundSummary } from '@/domain/ear-training';
import { useSettingsStore } from '@/shared/settings';
import { ThemeProvider } from '@/shared/theme';

import { encodeRoundSummary } from '../../summaryParams';
import { RoundSummaryScreen } from '../RoundSummaryScreen';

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

const SUMMARY: RoundSummary = {
  total: 10,
  correctCount: 8,
  correctedCount: 0,
  accuracy: 0.8,
  averageMs: 2400,
  averageReplays: 2.6,
  missedIntervals: ['M3', 'TT'],
  fastestInterval: 'P5',
  fastestMs: 900,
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

const renderScreen = () => render(<RoundSummaryScreen />, { wrapper: Providers });

const { soundEffects: mockSoundEffects } = jest.requireMock<{
  soundEffects: { play: jest.Mock };
}>('@/infrastructure/audio/soundEffects');

beforeEach(() => {
  mockSoundEffects.play.mockClear();
  useSettingsStore.setState({ soundEffectsEnabled: true });
  mockParams = { mode: 'interval', summary: encodeRoundSummary(SUMMARY) };
  mockDismissAll.mockClear();
});

describe('RoundSummaryScreen', () => {
  it('con fallos ofrece repasarlos, aunque se corrigieran', async () => {
    const round = { mode: 'interval', level: '3' };
    mockParams = { ...round, summary: encodeRoundSummary(SUMMARY), failed: '2,9', from: '77' };
    const user = userEvent.setup();
    await renderScreen();
    await user.press(screen.getByRole('button', { name: 'Repasar 2 fallos' }));
    expect(mockReplace).toHaveBeenCalledWith({
      pathname: '/exercise/round',
      params: { ...round, review: '2,9', from: '77' },
    });
  });

  it('el resultado de un repaso lo dice, y sin fallos no hay nada más que repasar', async () => {
    const summary = encodeRoundSummary({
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

  it('resume la ronda con el porcentaje y las dos medidas por pregunta', async () => {
    await renderScreen();

    expect(screen.getByText('80%')).toBeOnTheScreen();
    expect(screen.getByText('8 de 10 correctas')).toBeOnTheScreen();
    expect(screen.getByText('2.4 s')).toBeOnTheScreen();
    expect(screen.getByText('Por pregunta')).toBeOnTheScreen();
    expect(screen.getByText('2.6')).toBeOnTheScreen();
    expect(screen.getByText('Repeticiones')).toBeOnTheScreen();
  });

  it('nombra el acierto más rápido y los intervalos por repasar', async () => {
    await renderScreen();

    expect(screen.getByText('5ªJ')).toBeOnTheScreen();
    expect(screen.getByText('en 0.9 s')).toBeOnTheScreen();
    expect(screen.getByText('3ªM')).toBeOnTheScreen();
    expect(screen.getByText('4ªaum/5ªdism')).toBeOnTheScreen();
  });

  it('continuar cierra el resultado y vuelve al menú de Ejercicios', async () => {
    const user = userEvent.setup();
    await renderScreen();

    await user.press(screen.getByText('Continuar'));

    expect(mockDismissAll).toHaveBeenCalled();
  });

  it('al aparecer suena UNA vez "superada" si acertó al menos la mitad', async () => {
    await renderScreen();
    await screen.rerender(<RoundSummaryScreen />);

    expect(mockSoundEffects.play.mock.calls).toEqual([['cleared']]);
  });

  it('con menos de la mitad de aciertos suena "no superada"', async () => {
    mockParams = {
      mode: 'interval',
      summary: encodeRoundSummary({ ...SUMMARY, correctCount: 4, accuracy: 0.4 }),
    };
    await renderScreen();

    expect(mockSoundEffects.play.mock.calls).toEqual([['failed']]);
  });

  it('con los efectos de sonido desactivados en Ajustes no suena nada', async () => {
    useSettingsStore.setState({ soundEffectsEnabled: false });
    await renderScreen();

    expect(mockSoundEffects.play).not.toHaveBeenCalled();
    expect(screen.getByText('80%')).toBeOnTheScreen();
  });

  it('sin un resumen válido en la ruta no rompe: solo no pinta nada', async () => {
    mockParams = { mode: 'interval', summary: 'no-es-json' };
    await renderScreen();

    expect(mockSoundEffects.play).not.toHaveBeenCalled();

    expect(screen.getByText('Continuar')).toBeOnTheScreen();
    expect(screen.queryByText('Por pregunta')).not.toBeOnTheScreen();
  });
});
