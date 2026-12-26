import { act, render, screen, userEvent } from '@testing-library/react-native';
import { BackHandler, Text } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { motion, ThemeProvider } from '@/shared/theme';

import { BottomSheet, useBottomSheet } from '../BottomSheet';
import { SheetHost } from '../SheetHost';

// El foco de la pantalla, a mano: `mockBlur` es que otra la tape y `mockFocus`, volver.
let mockFocus: () => void;
let mockBlur: () => void;
jest.mock('expo-router', () => {
  const { useEffect: mockUseEffect } = jest.requireActual('react');
  return {
    useFocusEffect: (effect: () => () => void) =>
      mockUseEffect(() => {
        let cleanup = effect();
        mockBlur = () => cleanup();
        mockFocus = () => {
          cleanup = effect();
        };
        return () => cleanup();
      }, [effect]),
  };
});

const onPress = jest.fn();
const onClose = jest.fn();
const onLeave = jest.fn();

function Shortcut() {
  const { leave } = useBottomSheet();
  return <Text onPress={() => leave(onLeave)}>Atajo</Text>;
}

async function openSheet(required = false) {
  await render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 320, height: 640 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <ThemeProvider>
        <SheetHost>
          <Text>Pantalla</Text>
          <BottomSheet
            title="Nivel 2"
            required={required}
            action={{ label: 'Empezar', tone: 'brand', onPress }}
            dismissLabel="Entendido"
            onClose={onClose}
          >
            <Text>Opciones</Text>
            <Shortcut />
          </BottomSheet>
        </SheetHost>
      </ThemeProvider>
    </SafeAreaProvider>,
  );
  return userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
}

describe('BottomSheet', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    onPress.mockClear();
    onClose.mockClear();
    onLeave.mockClear();
  });
  afterEach(() => jest.useRealTimers());

  it('abierto, esconde al lector de pantalla lo que tiene detrás', async () => {
    await openSheet();
    expect(screen.getByText('Opciones')).toBeTruthy();
    expect(screen.queryByText('Pantalla', { includeHiddenElements: false })).toBeNull();
  });

  it('al aceptar navega en el acto, una sola vez, y se cierra ya tapado', async () => {
    const user = await openSheet();
    await user.press(screen.getByText('Empezar'));
    await user.press(screen.getByText('Empezar'));
    expect(onPress).toHaveBeenCalledTimes(1);
    expect(onClose).not.toHaveBeenCalled();

    await act(async () => {
      mockBlur();
      jest.advanceTimersByTime(motion.screenCover - 1);
    });
    expect(onClose).not.toHaveBeenCalled();
    await act(async () => {
      jest.advanceTimersByTime(1);
    });
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('una opción puede navegar sin esperar a la acción, y solo la primera cuenta', async () => {
    const user = await openSheet();
    await user.press(screen.getByText('Atajo'));
    await user.press(screen.getByText('Empezar'));
    expect(onLeave).toHaveBeenCalledTimes(1);
    expect(onPress).not.toHaveBeenCalled();
  });

  it('el botón neutro solo baja el panel', async () => {
    const user = await openSheet();
    await user.press(screen.getByText('Entendido'));
    await act(async () => {
      jest.advanceTimersByTime(motion.panel * 2);
    });
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(onPress).not.toHaveBeenCalled();
  });

  it('si se vuelve antes de quedar tapado, se cierra al volver', async () => {
    const user = await openSheet();
    await user.press(screen.getByText('Empezar'));
    await act(async () => {
      mockBlur();
      mockFocus();
    });
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it.each([
    [false, 1],
    [true, 0],
  ])(
    'con required=%s, el "atrás" lo cierra %i veces; el botón, siempre',
    async (required, times) => {
      const listen = jest.spyOn(BackHandler, 'addEventListener');
      const user = await openSheet(required);
      expect(screen.queryAllByLabelText('Cerrar')).toHaveLength(required ? 0 : 1);
      // El manejador del panel no usa el evento que le pasa Android.
      const back = listen.mock.calls.at(-1)![1] as () => unknown;
      const settle = () => act(async () => jest.advanceTimersByTime(motion.panel * 2));
      await act(async () => {
        expect(back()).toBe(true);
      });
      await settle();
      expect(onClose).toHaveBeenCalledTimes(times);
      await user.press(screen.getByText('Entendido'));
      await settle();
      expect(onClose).toHaveBeenCalled();
      listen.mockRestore();
    },
  );
});
