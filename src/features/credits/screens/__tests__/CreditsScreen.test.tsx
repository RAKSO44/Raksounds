import { ReactNode } from 'react';
import { Linking } from 'react-native';
import { render, screen, userEvent } from '@testing-library/react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { ThemeProvider } from '@/shared/theme';

import { CreditsScreen } from '../CreditsScreen';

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

const renderScreen = () => render(<CreditsScreen />, { wrapper: Providers });

describe('CreditsScreen', () => {
  it('no muestra la tarjeta de creación de la app (eso se queda en docs)', async () => {
    await renderScreen();

    expect(screen.queryByText('Creación de la app')).not.toBeOnTheScreen();
    expect(screen.queryByText('Oscar Alonso Cruzalegui Castillo')).not.toBeOnTheScreen();
  });

  it('muestra el mensaje del autor', async () => {
    await renderScreen();

    expect(screen.getByText(/ensamble de AdhaC/)).toBeOnTheScreen();
  });

  it('no menciona colaboradores internos (eso se queda en docs)', async () => {
    await renderScreen();

    expect(screen.queryByText('Claude Code')).not.toBeOnTheScreen();
  });

  it('cumple la atribución CC BY de las muestras: autor, licencia y modificación', async () => {
    await renderScreen();

    expect(screen.getByText(/Alexander Holm/)).toBeOnTheScreen();
    expect(screen.getByText('Licencia CC BY 3.0')).toBeOnTheScreen();
    expect(screen.getByText(/fueron modificadas/)).toBeOnTheScreen();
  });

  it('tocar la licencia de las muestras abre su página', async () => {
    const openURL = jest.spyOn(Linking, 'openURL').mockResolvedValue(true);
    const user = userEvent.setup();
    await renderScreen();

    await user.press(screen.getByLabelText('Licencia CC BY 3.0'));

    expect(openURL).toHaveBeenCalledWith('https://creativecommons.org/licenses/by/3.0/');
    openURL.mockRestore();
  });
});
