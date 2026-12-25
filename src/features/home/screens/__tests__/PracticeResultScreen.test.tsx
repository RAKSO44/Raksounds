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
  useNavigation: () => ({ isFocused: () => true }),
  useRouter: () => ({ push: jest.fn(), back: jest.fn(), replace: mockReplace }),
  useLocalSearchParams: () => mockParams,
}));

beforeEach(() => mockReplace.mockClear());

const renderScreen = (params: Record<string, string>) => {
  mockParams = params;
  return render(<PracticeResultScreen />, { wrapper: Providers });
};

describe('PracticeResultScreen', () => {
  it('repasar trae todos los fallos, también los ya corregidos', async () => {
    const user = userEvent.setup();
    const params = { module: 'notes', score: '12', failed: '2,9,15', pending: '9', from: '77' };
    await renderScreen(params);

    expect(screen.getByText('14/15')).toBeTruthy();
    expect(screen.getByText('Resueltos')).toBeTruthy();
    await user.press(screen.getByRole('button', { name: 'Repasar 3 fallos' }));

    expect(mockReplace).toHaveBeenCalledWith({
      pathname: '/lesson/practice',
      params: { module: 'notes', review: '2,9,15', pending: '9', score: '12', from: '77' },
    });
  });

  it('sin fallos no hay nada que repasar', async () => {
    await renderScreen({ module: 'notes', score: '15', failed: '', pending: '' });
    expect(screen.queryByRole('button', { name: /^Repasar/ })).toBeNull();
    expect(screen.getByRole('button', { name: 'Continuar' })).toBeTruthy();
  });

  it('al volver del repaso suma lo recuperado: +3 y sube de 12 a 15', async () => {
    jest.useFakeTimers();
    try {
      await renderScreen({ module: 'notes', score: '12', gained: '3', failed: '', pending: '' });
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

  it('una lección corregida queda completada, y su repaso vuelve a la misma lección', async () => {
    const user = userEvent.setup();
    await renderScreen({ module: 'figures', set: 'lesson2', score: '10', failed: '3,4' });
    expect(screen.getByText('12/12')).toBeTruthy();
    expect(screen.getByText('¡Lección 2 completada!')).toBeTruthy();
    await user.press(screen.getByRole('button', { name: 'Repasar 2 fallos' }));
    expect(mockReplace.mock.calls[0][0].params).toMatchObject({ set: 'lesson2', review: '3,4' });
  });

  it('una lección con muchos fallos sin resolver dice cuánto falta', async () => {
    const pending = '1,2,3,4,5';
    await renderScreen({ module: 'figures', set: 'lesson2', score: '7', failed: pending, pending });
    expect(screen.getByText('Sigue practicando')).toBeTruthy();
    expect(screen.getByText(/^Resuelve 10 de 12 para completar la lección/)).toBeTruthy();
  });

  it('muestra la experiencia de esa actividad junto a las cifras', async () => {
    useExperienceStore.setState({ database: EMPTY_DATABASE });
    const activity = recordActivity(
      { type: 'practice', module: 'figures', set: 'lesson2' },
      { total: 12, correct: 12, close: 0, corrected: 0, durationMs: 1000 },
    );
    await renderScreen({ module: 'figures', set: 'lesson2', score: '12', activity });
    expect(screen.getByLabelText('Ganaste 20 puntos de experiencia, 15 de bonus')).toBeTruthy();
    expect(screen.getByText('Primera vez')).toBeTruthy();
    expect(screen.getByText('Precisión')).toBeTruthy();
    // La cifra sube sola hasta el total, bonus a bonus.
    expect(await screen.findByText('+20 XP', {}, { timeout: 4000 })).toBeTruthy();
  });

  it('la lección que completa los ejercicios del módulo lo dice', async () => {
    await renderScreen({ module: 'figures', set: 'lesson3', score: '14', completed: '1' });
    expect(screen.getByText('¡Práctica completada!')).toBeTruthy();
    expect(screen.getByText(/^Te falta la teoría/)).toBeTruthy();
  });
});
