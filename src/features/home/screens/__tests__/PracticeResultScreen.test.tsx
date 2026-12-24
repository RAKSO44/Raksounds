import { ReactNode } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { act, render, screen, userEvent } from '@testing-library/react-native';

import { EMPTY_DATABASE } from '@/domain/experience';
import { recordActivity, useExperienceStore } from '@/shared/experience';
import { ThemeProvider } from '@/shared/theme';

import { PracticeResultScreen } from '../PracticeResultScreen';

function Providers({ children }: { children: ReactNode }) {
  return (
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 360, height: 720 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <ThemeProvider>{children}</ThemeProvider>
    </SafeAreaProvider>
  );
}

const mockReplace = jest.fn();
let mockParams: Record<string, string> = {};
jest.mock('expo-router', () => ({
  useRouter: () => ({ push: jest.fn(), back: jest.fn(), replace: mockReplace }),
  useLocalSearchParams: () => mockParams,
}));

beforeEach(() => mockReplace.mockClear());

const renderScreen = (params: Record<string, string>) => {
  mockParams = params;
  return render(<PracticeResultScreen />, { wrapper: Providers });
};

describe('PracticeResultScreen', () => {
  it('con fallos ofrece reintentarlos: solo esas posiciones, sumando a lo que ya tenía', async () => {
    const user = userEvent.setup();
    await renderScreen({ module: 'notes', score: '12', failed: '2,9,15' });

    expect(screen.getByText('12/15')).toBeTruthy();
    expect(screen.queryByLabelText('Volver a practicar')).toBeNull();
    await user.press(screen.getByRole('button', { name: 'Reintentar fallos' }));

    expect(mockReplace).toHaveBeenCalledWith({
      pathname: '/lesson/practice',
      params: { module: 'notes', retry: '2,9,15', base: '12' },
    });
  });

  it('sin fallos no hay nada que reintentar', async () => {
    await renderScreen({ module: 'notes', score: '15', failed: '' });
    expect(screen.queryByRole('button', { name: 'Reintentar fallos' })).toBeNull();
    expect(screen.getByRole('button', { name: 'Continuar' })).toBeTruthy();
  });

  it('al volver del reintento suma lo recuperado: +3 y sube de 12 a 15', async () => {
    jest.useFakeTimers();
    try {
      await renderScreen({ module: 'notes', score: '15', gained: '3', failed: '' });
      expect(screen.getByText('+3')).toBeTruthy();
      expect(screen.getByText('12/15')).toBeTruthy();
      await act(async () => {
        jest.advanceTimersByTime(5000);
      });
      expect(screen.getByText('15/15')).toBeTruthy();
    } finally {
      jest.useRealTimers();
    }
  });

  it('una lección siempre queda completada: aciertos a la primera y sin reintento', async () => {
    await renderScreen({ module: 'figures', set: 'lesson2', score: '5' });
    expect(screen.getByText('5/12')).toBeTruthy();
    expect(screen.getByText('A la primera')).toBeTruthy();
    expect(screen.getByText('¡Lección 2 completada!')).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Reintentar fallos' })).toBeNull();
  });

  it('muestra la experiencia de esa actividad junto a las cifras', async () => {
    useExperienceStore.setState({ database: EMPTY_DATABASE });
    const activity = recordActivity(
      { type: 'practice', module: 'figures', set: 'lesson2' },
      { total: 12, correct: 12, close: 0, corrected: 0, durationMs: 1000 },
    );
    await renderScreen({ module: 'figures', set: 'lesson2', score: '12', activity });
    expect(screen.getByLabelText('Ganaste 20 puntos de experiencia')).toBeTruthy();
    // La cifra sube sola hasta el total.
    expect(await screen.findByText('+20 XP', {}, { timeout: 4000 })).toBeTruthy();
  });

  it('la lección que completa los ejercicios del módulo lo dice', async () => {
    await renderScreen({ module: 'figures', set: 'lesson3', score: '14', completed: '1' });
    expect(screen.getByText('¡Práctica completada!')).toBeTruthy();
    expect(screen.getByText(/^Te falta la teoría/)).toBeTruthy();
  });
});
