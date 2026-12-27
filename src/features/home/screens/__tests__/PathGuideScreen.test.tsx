import { ReactNode } from 'react';
import { fireEvent, render, screen, userEvent } from '@testing-library/react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { useLessonProgressStore } from '@/shared/lesson-progress';
import { ThemeProvider } from '@/shared/theme';

import { GuideModule } from '../../components/GuideModule';
import { PathGuideScreen } from '../PathGuideScreen';

const mockBack = jest.fn();
jest.mock('expo-router', () => ({
  useNavigation: () => ({ isFocused: () => true }),
  useRouter: () => ({ push: jest.fn(), back: mockBack }),
}));

function Providers({ children }: { children: ReactNode }) {
  return (
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 360, height: 640 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <ThemeProvider>{children}</ThemeProvider>
    </SafeAreaProvider>
  );
}

it('explica la ruta y vuelve con la flecha', async () => {
  await render(<PathGuideScreen />, { wrapper: Providers });
  expect(screen.getByText('Teoría: aprende el tema')).toBeOnTheScreen();
  await userEvent.press(screen.getByLabelText('Volver'));
  expect(mockBack).toHaveBeenCalled();
});

it('el módulo de muestra se completa sin tocar el progreso real', async () => {
  const before = useLessonProgressStore.getState().modules;
  await render(<GuideModule />, { wrapper: Providers });
  await fireEvent(screen.getByText('Teoría: aprende el tema'), 'layout', {
    nativeEvent: { layout: { width: 328 } },
  });
  await userEvent.press(screen.getByLabelText('Teoría'));
  expect(screen.getByLabelText('Teoría (leída)')).toBeOnTheScreen();
  await userEvent.press(screen.getByLabelText(/^Ejercicios/));
  expect(screen.getByLabelText('Ejercicios (completados)')).toBeOnTheScreen();
  expect(useLessonProgressStore.getState().modules).toBe(before);
});
