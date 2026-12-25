import { ReactNode, useEffect } from 'react';
import { act, render, screen } from '@testing-library/react-native';

import { motion, ThemeProvider } from '@/shared/theme';

import { recordActivity } from '../experienceStore';
import { XpTotal } from '../XpTotal';

let mockFocused = true;
const mockUseEffect = useEffect;
jest.mock('expo-router', () => ({
  useFocusEffect: (effect: () => void) => {
    const focused = mockFocused;
    mockUseEffect(() => (focused ? effect() : undefined), [effect, focused]);
  },
}));

const wrapper = ({ children }: { children: ReactNode }) => (
  <ThemeProvider>{children}</ThemeProvider>
);

/** Gana experiencia fuera de la pantalla. */
const earn = () =>
  recordActivity(
    { type: 'round', exercise: 'interval', level: 1, scope: 'all' },
    { total: 10, correct: 10, close: 0, corrected: 0, durationMs: 1000 },
  );

const wait = (ms: number) => act(async () => jest.advanceTimersByTime(ms));

beforeEach(() => {
  jest.useFakeTimers();
  mockFocused = true;
});
afterEach(() => jest.useRealTimers());

describe('XpTotal', () => {
  it('muestra lo ganado al sumarse', async () => {
    await render(<XpTotal showGain />, { wrapper });
    expect(screen.queryByText(/^\+/)).toBeNull();

    await act(async () => void earn());
    expect(screen.getByText(/^\+/)).toBeTruthy();
  });

  it('no repite la subida si se cambia de pantalla a mitad', async () => {
    const view = await render(<XpTotal showGain />, { wrapper });
    await wait(motion.xpGainHold);
    await act(async () => void earn());
    await wait(motion.xpGainHold / 2);
    expect(screen.getByText(/^\+/)).toBeTruthy();

    mockFocused = false;
    await view.rerender(<XpTotal showGain />);
    expect(screen.queryByText(/^\+/)).toBeNull();

    mockFocused = true;
    await view.rerender(<XpTotal showGain />);
    expect(screen.queryByText(/^\+/)).toBeNull();
  });

  it('lo ganado y no visto todavía espera a que se vuelva', async () => {
    mockFocused = false;
    const view = await render(<XpTotal showGain />, { wrapper });
    await act(async () => void earn());
    await wait(motion.xpGainHold * 2);
    expect(screen.queryByText(/^\+/)).toBeNull();

    mockFocused = true;
    await view.rerender(<XpTotal showGain />);
    expect(screen.getByText(/^\+/)).toBeTruthy();
  });
});
