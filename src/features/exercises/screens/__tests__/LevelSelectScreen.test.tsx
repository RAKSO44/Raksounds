import { ReactNode } from 'react';
import { act, render, screen, userEvent } from '@testing-library/react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { EMPTY_PROGRESS, PRACTICE_KINDS } from '@/domain/lessons';
import {
  useLessonProgressStore,
  usePracticeGuideStore,
  useStageSelectionStore,
} from '@/shared/lesson-progress';
import { ThemeProvider } from '@/shared/theme';

import { LevelSelectScreen } from '../LevelSelectScreen';

const mockPush = jest.fn();
const mockBack = jest.fn();
const mockDismissTo = jest.fn();
/** Volver a la pantalla: el panel aceptado se cierra. */
let mockRefocus: () => void;
let mockParams: { mode?: string; level?: string } = { mode: 'interval' };

jest.mock('expo-router', () => ({
  useNavigation: () => ({ isFocused: () => true }),
  useRouter: () => ({ push: mockPush, back: mockBack, dismissTo: mockDismissTo }),
  useLocalSearchParams: () => mockParams,
  useFocusEffect: (effect: () => void) => {
    mockRefocus = effect;
  },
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

/** El panel ya está en pantalla. */
async function openSheet() {
  expect(await screen.findByText('Con los anteriores')).toBeOnTheScreen();
}

const renderScreen = () => render(<LevelSelectScreen />, { wrapper: Providers });

beforeEach(() => {
  mockParams = { mode: 'interval' };
  mockPush.mockClear();
  mockBack.mockClear();
  mockDismissTo.mockClear();
  useLessonProgressStore.setState({ modules: {} });
  // Con el consejo ya visto en todos los niveles: sus casos van aparte.
  usePracticeGuideStore.setState({
    announced: [],
    advised: PRACTICE_KINDS.flatMap((kind) => [1, 2, 3, 4, 5, 6].map((n) => `${kind}-${n}`)),
  });
});

describe('consejo de ver antes la ruta', () => {
  const LEARNED = { ...EMPTY_PROGRESS, theoryCompleted: true, practiceCompleted: true };
  beforeEach(() => usePracticeGuideStore.setState({ advised: [] }));

  it('con lo del nivel 1 visto entra directo; el 2 dice qué falta, sin lo ya completado', async () => {
    mockParams = { mode: 'singNote' };
    useLessonProgressStore.setState({ modules: { notes: LEARNED } });
    const user = userEvent.setup();
    await renderScreen();

    await user.press(screen.getByText('NIVEL 1'));
    await user.press(screen.getByText('Confirmar'));
    expect(mockPush).toHaveBeenCalledTimes(1);

    await user.press(screen.getByText('NIVEL 2'));
    await user.press(screen.getByText('Confirmar'));
    expect(screen.getByText('Antes del nivel 2')).toBeOnTheScreen();
    expect(screen.queryByLabelText(/^Ver el módulo 1: /)).toBeNull();
    expect(screen.queryByText('Próximamente')).toBeNull();
    expect(screen.getByLabelText('Ver el módulo 11: Intervalos 1')).toBeOnTheScreen();
    expect(mockPush).toHaveBeenCalledTimes(1);
  });

  it('"Practicar igual" entra y ese nivel no vuelve a avisar; los demás sí', async () => {
    const user = userEvent.setup();
    await renderScreen();
    await user.press(screen.getByText('NIVEL 1'));
    await user.press(screen.getByText('Confirmar'));
    await user.press(screen.getByText('Practicar igual'));
    expect(mockPush).toHaveBeenCalledTimes(1);
    await act(async () => mockRefocus());

    await user.press(screen.getByText('Confirmar'));
    expect(mockPush).toHaveBeenCalledTimes(2);
    await user.press(screen.getByText('NIVEL 2'));
    await user.press(screen.getByText('Confirmar'));
    expect(screen.getByText('Antes del nivel 2')).toBeOnTheScreen();
  });

  it('tocar un módulo lleva a verlo, y el nivel volverá a avisar', async () => {
    const user = userEvent.setup();
    await renderScreen();
    await user.press(screen.getByText('NIVEL 1'));
    await user.press(screen.getByText('Confirmar'));
    await user.press(screen.getByLabelText(/^Ver el módulo 1: /));
    expect(mockDismissTo).toHaveBeenCalledWith('/');
    expect(useStageSelectionStore.getState().pendingModule).toBe('notes');
    expect(usePracticeGuideStore.getState().advised).toEqual([]);
  });

  it('al cantar intervalos, tras el consejo viene el panel de con qué practicar', async () => {
    mockParams = { mode: 'singInterval' };
    const user = userEvent.setup();
    await renderScreen();
    await user.press(screen.getByText('NIVEL 3'));
    await user.press(screen.getByText('Confirmar'));
    await user.press(screen.getByText('Practicar igual'));
    await openSheet();
    expect(screen.queryByText('Antes del nivel 3')).toBeNull();
    expect(mockPush).not.toHaveBeenCalled();
  });

  it('al venir del aviso de la ruta, el nivel alcanzado ya está elegido', async () => {
    mockParams = { mode: 'singNote', level: '1' };
    useLessonProgressStore.setState({ modules: { notes: LEARNED } });
    const user = userEvent.setup();
    await renderScreen();
    await user.press(screen.getByText('Confirmar'));
    expect(mockPush).toHaveBeenCalledWith({
      pathname: '/exercise/sing',
      params: { kind: 'singNote', level: '1', scope: 'all' },
    });
  });
});

describe('LevelSelectScreen', () => {
  it('muestra los seis niveles con lo que añade cada uno', async () => {
    await renderScreen();

    expect(screen.getByText('NIVEL 1')).toBeOnTheScreen();
    expect(screen.getByText('NIVEL 6')).toBeOnTheScreen();
    expect(screen.queryByText('NIVEL 7')).toBeNull();
    // El primero enumera sus intervalos; los siguientes son incrementales.
    expect(screen.getByText('8ªJ, 5ªJ y unísono')).toBeOnTheScreen();
    expect(screen.getByText('+ 3ªM')).toBeOnTheScreen();
    expect(screen.getByText('+ 2ªM y 6ªM')).toBeOnTheScreen();
  });

  it('la brújula dice qué módulos usa cada nivel y lleva a verlo', async () => {
    const user = userEvent.setup();
    await renderScreen();
    expect(screen.queryByText('Intervalos 2')).toBeNull();

    await user.press(screen.getByLabelText('En qué módulo se ve cada nivel'));
    expect(screen.getByText('Etapa 3: Intervalos y escalas')).toBeOnTheScreen();
    expect(screen.getByText('Entendido')).toBeOnTheScreen();
    await user.press(screen.getByLabelText('Ver el módulo 12: Intervalos 2. Desde el nivel 3'));
    expect(mockDismissTo).toHaveBeenCalledWith('/');
    expect(useStageSelectionStore.getState()).toMatchObject({
      pending: 3,
      pendingModule: 'intervals2',
      last: 3,
    });
  });

  it('agrupa por etapa los módulos de un ejercicio que recorre varias', async () => {
    mockParams = { mode: 'singNote' };
    const user = userEvent.setup();
    await renderScreen();

    await user.press(screen.getByLabelText('En qué módulo se ve cada nivel'));
    expect(screen.getByText('Etapa 0: Introducción')).toBeOnTheScreen();
    expect(screen.getByText('Etapa 5: Acordes y arpegios')).toBeOnTheScreen();
    expect(screen.getByText('Etapa 6: Armonía')).toBeOnTheScreen();
  });

  it('el título es el del modo elegido', async () => {
    await renderScreen();

    expect(screen.getByText('Identificación de intervalo')).toBeOnTheScreen();
  });

  it('sin nivel elegido, confirmar no hace nada', async () => {
    const user = userEvent.setup();
    await renderScreen();

    await user.press(screen.getByText('Confirmar'));

    expect(mockPush).not.toHaveBeenCalled();
  });

  it('al elegir un nivel, confirmar empieza la ronda con ese modo y nivel', async () => {
    const user = userEvent.setup();
    await renderScreen();

    await user.press(screen.getByText('NIVEL 4'));
    // Los auditivos son siempre acumulados: no se pregunta con qué practicar.
    expect(screen.queryByText('Solo este nivel')).toBeNull();
    await user.press(screen.getByText('Confirmar'));

    expect(mockPush).toHaveBeenCalledWith({
      pathname: '/exercise/round',
      params: { mode: 'interval', level: '4' },
    });
  });

  it('un modo desconocido en la ruta cae en el primer tipo', async () => {
    mockParams = { mode: 'inventado' };
    await renderScreen();

    expect(screen.getByText('Identificación de intervalo')).toBeOnTheScreen();
  });

  it('la flecha de la cabecera vuelve atrás', async () => {
    const user = userEvent.setup();
    await renderScreen();

    await user.press(screen.getByLabelText('Volver'));

    expect(mockBack).toHaveBeenCalled();
  });

  it('al cantar intervalos, un nivel se practica con los anteriores (ya elegido) o solo', async () => {
    mockParams = { mode: 'singInterval' };
    const user = userEvent.setup();
    await renderScreen();

    expect(screen.getByText('Entonación de intervalos')).toBeOnTheScreen();

    // Elegir el nivel solo lo marca: el panel espera a "Confirmar".
    await user.press(screen.getByText('NIVEL 3'));
    expect(screen.queryByText('Con los anteriores')).toBeNull();
    await user.press(screen.getByText('Confirmar'));
    await openSheet();
    await user.press(screen.getByText('Empezar'));
    expect(mockPush).toHaveBeenLastCalledWith({
      pathname: '/exercise/sing',
      params: { kind: 'singInterval', level: '3', scope: 'all' },
    });

    // Al volver, el nivel sigue elegido y "Confirmar" abre el panel de nuevo.
    await act(async () => mockRefocus());
    expect(screen.queryByText('Con los anteriores')).toBeNull();
    await user.press(screen.getByText('Confirmar'));
    await openSheet();
    await user.press(screen.getByText('Solo este nivel'));
    await user.press(screen.getByText('Empezar'));
    expect(mockPush).toHaveBeenLastCalledWith({
      pathname: '/exercise/sing',
      params: { kind: 'singInterval', level: '3', scope: 'own' },
    });
  });

  it('el nivel 1 no tiene anteriores: entra directo', async () => {
    mockParams = { mode: 'singInterval' };
    const user = userEvent.setup();
    await renderScreen();

    await user.press(screen.getByText('NIVEL 1'));
    expect(screen.queryByText('Solo este nivel')).toBeNull();
    await user.press(screen.getByText('Confirmar'));

    expect(mockPush).toHaveBeenCalledWith({
      pathname: '/exercise/sing',
      params: { kind: 'singInterval', level: '1', scope: 'all' },
    });
  });

  it('entonación de notas tiene sus cinco niveles propios', async () => {
    mockParams = { mode: 'singNote' };
    await renderScreen();

    expect(screen.getByText('Una nota: cántala igual')).toBeOnTheScreen();
    expect(screen.getByText('Tríadas invertidas')).toBeOnTheScreen();
    expect(screen.getByText('NIVEL 5')).toBeOnTheScreen();
    expect(screen.queryByText('NIVEL 6')).toBeNull();
  });
});
