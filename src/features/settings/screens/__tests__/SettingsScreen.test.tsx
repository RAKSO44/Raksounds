import { ReactNode } from 'react';
import { render, screen, userEvent } from '@testing-library/react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { useSettingsStore } from '@/shared/settings';
import { ThemeProvider } from '@/shared/theme';

import { SettingsScreen } from '../SettingsScreen';

jest.mock('expo-router', () => ({
  useRouter: () => ({ push: jest.fn(), back: jest.fn() }),
  useNavigation: () => ({ isFocused: () => true }),
}));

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

const renderScreen = () => render(<SettingsScreen />, { wrapper: Providers });

beforeEach(() => {
  // El store es global: se restaura a los valores por defecto entre tests.
  useSettingsStore.setState({
    hapticsEnabled: true,
    themeMode: 'system',
    showOctave: false,
    soundEffectsEnabled: true,
  });
});

describe('SettingsScreen', () => {
  it('muestra las secciones de ajustes', async () => {
    await renderScreen();

    expect(screen.getByText('Configuración')).toBeOnTheScreen();
    expect(screen.getByText('Háptica')).toBeOnTheScreen();
    expect(screen.getByText('Octava')).toBeOnTheScreen();
    expect(screen.getByText('Efectos de sonido')).toBeOnTheScreen();
    expect(screen.getByText('Créditos')).toBeOnTheScreen();
    expect(screen.getByText('Política de privacidad')).toBeOnTheScreen();
    for (const option of ['Claro', 'Oscuro', 'Sistema']) {
      expect(screen.getByText(option)).toBeOnTheScreen();
    }
  });

  it('apagar el toggle desactiva la háptica en el store', async () => {
    await renderScreen();

    await userEvent.press(screen.getByRole('switch', { name: 'Háptica' }));

    expect(useSettingsStore.getState().hapticsEnabled).toBe(false);
  });

  it('apagar los efectos de sonido lo guarda en el store', async () => {
    await renderScreen();

    const toggle = screen.getByRole('switch', { name: 'Efectos de sonido' });
    expect(toggle).toBeChecked();

    await userEvent.press(toggle);

    expect(useSettingsStore.getState().soundEffectsEnabled).toBe(false);
  });

  it('la octava arranca desactivada y encenderla la guarda en el store', async () => {
    await renderScreen();

    const toggle = screen.getByRole('switch', { name: 'Octava' });
    expect(toggle).not.toBeChecked();

    await userEvent.press(toggle);

    expect(useSettingsStore.getState().showOctave).toBe(true);
  });

  it('elegir un modo de apariencia lo guarda en el store', async () => {
    const user = userEvent.setup();
    await renderScreen();

    await user.press(screen.getByText('Oscuro'));

    expect(useSettingsStore.getState().themeMode).toBe('dark');
  });
});
