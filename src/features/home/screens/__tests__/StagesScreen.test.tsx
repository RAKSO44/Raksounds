import { ReactNode } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { render, screen, userEvent } from '@testing-library/react-native';

import { ThemeProvider } from '@/shared/theme';

import { useStageSelectionStore } from '@/shared/lesson-progress';
import { StagesScreen } from '../StagesScreen';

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

const mockBack = jest.fn();
jest.mock('expo-router', () => ({
  useNavigation: () => ({ isFocused: () => true }),
  useRouter: () => ({ push: jest.fn(), back: mockBack, replace: jest.fn() }),
  useLocalSearchParams: () => ({ current: '1' }),
}));

beforeEach(() => {
  mockBack.mockClear();
  useStageSelectionStore.setState({ pending: null, last: 0 });
});

describe('StagesScreen', () => {
  it('lista todas las etapas con la actual resaltada', async () => {
    await render(<StagesScreen />, { wrapper: Providers });
    expect(screen.getByLabelText(/^Ir a la etapa 0: /)).toBeTruthy();
    expect(screen.getByLabelText(/^Ir a la etapa 1: .* \(etapa actual\)$/)).toBeTruthy();
    expect(screen.getByLabelText('Ir a la etapa 2: La escala mayor')).toBeTruthy();
    expect(screen.getByLabelText('Ir a la etapa 3: Intervalos y escalas')).toBeTruthy();
    expect(screen.getByLabelText('Ir a la etapa 4: Más ritmo')).toBeTruthy();
  });

  it('elegir una etapa la deja pendiente para el Home, la guarda como última y vuelve atrás', async () => {
    const user = userEvent.setup();
    await render(<StagesScreen />, { wrapper: Providers });

    await user.press(screen.getByLabelText('Ir a la etapa 4: Más ritmo'));
    expect(useStageSelectionStore.getState().pending).toBe(4);
    expect(useStageSelectionStore.getState().last).toBe(4);
    expect(mockBack).toHaveBeenCalled();
  });
});
