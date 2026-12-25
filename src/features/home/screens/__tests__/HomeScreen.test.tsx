import { ReactNode, useEffect } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { act, fireEvent, render, screen, userEvent } from '@testing-library/react-native';

import { completeTheory, EMPTY_PROGRESS, recordPractice, recordSet } from '@/domain/lessons';
import { ThemeProvider } from '@/shared/theme';

import {
  useLessonProgressStore,
  usePracticeGuideStore,
  useStageSelectionStore,
} from '@/shared/lesson-progress';
import { HomeScreen } from '../HomeScreen';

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

const mockPush = jest.fn();
const mockUseEffect = useEffect;
jest.mock('expo-router', () => ({
  useNavigation: () => ({ isFocused: () => true }),
  useRouter: () => ({
    push: mockPush,
    back: jest.fn(),
    replace: jest.fn(),
  }),
  // Enfocada desde el primer render, como la pestaña visible.
  useFocusEffect: (effect: () => void) => mockUseEffect(effect, [effect]),
}));

const AT = '2026-11-16T10:00:00.000Z';
const DONE = recordPractice(completeTheory(EMPTY_PROGRESS, AT), 14, 15, AT);

beforeEach(() => {
  mockPush.mockClear();
  usePracticeGuideStore.setState({ announced: [], advised: [] });
  useLessonProgressStore.setState({ modules: {} });
  useStageSelectionStore.setState({ pending: null, pendingModule: null, last: 0 });
});

const renderScreen = () => render(<HomeScreen />, { wrapper: Providers });
/** El aviso espera a que el módulo termine de volverse dorado. */
const WAIT = { timeout: 4000 };
const MODULE_1 = /^Módulo 1: Las notas musicales/;

describe('HomeScreen', () => {
  it('muestra las etapas 0 a 7 con todos sus módulos, sin bloqueos', async () => {
    await renderScreen();
    expect(screen.getByLabelText(/^Etapa 0: Introducción/)).toBeTruthy();
    expect(screen.getByLabelText('Etapa 1: Ritmo')).toBeTruthy();
    expect(screen.getByLabelText('Etapa 2: La escala mayor')).toBeTruthy();
    expect(screen.getByLabelText('Etapa 6: Armonía')).toBeTruthy();
    expect(screen.getByLabelText('Etapa 7: Lectura de partituras')).toBeTruthy();
    expect(screen.getByLabelText('Módulo 1: Las notas musicales. Sin empezar')).toBeTruthy();
    expect(screen.getByLabelText('Módulo 2: Pulso y tempo. Sin empezar')).toBeTruthy();
    expect(screen.getByLabelText('Módulo 3: Figuras musicales. Sin empezar')).toBeTruthy();
    expect(screen.getByLabelText('Módulo 7: Tonos y semitonos. Próximamente')).toBeTruthy();
    expect(screen.getByLabelText('Módulo 16: El compás de 6/8. Sin empezar')).toBeTruthy();
    expect(
      screen.getByLabelText('Módulo 26: Armonización de la escala mayor. Próximamente'),
    ).toBeTruthy();
    expect(screen.getByLabelText('Módulo 40: Lectura completa. Próximamente')).toBeTruthy();
  });

  it('la tarjeta de etapa abre la pantalla de etapas con la actual', async () => {
    const user = userEvent.setup();
    await renderScreen();

    await user.press(screen.getByLabelText(/Ver todas las etapas$/));
    expect(mockPush).toHaveBeenCalledWith({ pathname: '/stages', params: { current: '0' } });
  });

  it('al tocar un módulo se abre con su temario y entra a Teoría o a Ejercicios', async () => {
    const user = userEvent.setup();
    await renderScreen();

    await user.press(screen.getByLabelText(MODULE_1));
    expect(screen.getByText('Octavas')).toBeTruthy();

    await user.press(screen.getByLabelText('Teoría'));
    expect(mockPush).toHaveBeenCalledWith({
      pathname: '/lesson/theory',
      params: { module: 'notes' },
    });

    await user.press(screen.getByLabelText('Ejercicios'));
    expect(mockPush).toHaveBeenLastCalledWith({
      pathname: '/lesson/practice',
      params: { module: 'notes' },
    });
  });

  it('se puede entrar al módulo 2 sin haber hecho el 1', async () => {
    const user = userEvent.setup();
    await renderScreen();
    await user.press(screen.getByLabelText(/^Módulo 2: Pulso y tempo/));
    await user.press(screen.getByLabelText('Ejercicios'));
    expect(mockPush).toHaveBeenCalledWith({
      pathname: '/lesson/practice',
      params: { module: 'pulse' },
    });
  });

  it('abrir otro módulo cierra el abierto, y tocar el temario lo cierra', async () => {
    const user = userEvent.setup();
    await renderScreen();
    await user.press(screen.getByLabelText(MODULE_1));
    expect(screen.getByText('Octavas')).toBeTruthy();

    await user.press(screen.getByLabelText(/^Módulo 2: Pulso y tempo/));
    expect(screen.queryByText('Octavas')).toBeNull();
    expect(screen.getByText('BPM')).toBeTruthy();

    await user.press(screen.getByLabelText('Cerrar módulo 2'));
    expect(screen.queryByText('BPM')).toBeNull();
  });

  it('un módulo sin lección se abre y avisa al pulsar su teoría o sus ejercicios', async () => {
    const user = userEvent.setup();
    await renderScreen();
    await user.press(screen.getByLabelText('Módulo 9: Escalas mayores. Próximamente'));
    expect(screen.queryByText('Entendido')).toBeNull();
    expect(screen.getByLabelText('Cerrar módulo 9')).toBeTruthy();

    await user.press(screen.getByLabelText('Teoría'));
    expect(screen.getByText(/^La teoría del módulo 9/)).toBeTruthy();
    expect(mockPush).not.toHaveBeenCalled();
    await user.press(screen.getByText('Entendido'));

    await user.press(screen.getByLabelText('Ejercicios'));
    expect(screen.getByText(/^Los ejercicios del módulo 9/)).toBeTruthy();
    expect(mockPush).not.toHaveBeenCalled();
    await user.press(screen.getByText('Entendido'));
  });

  it('los Patrones rítmicos salen como próximamente y avisan al abrir sus partes', async () => {
    const user = userEvent.setup();
    await renderScreen();
    expect(screen.getByLabelText('Módulo 18: Patrones rítmicos 2. Próximamente')).toBeTruthy();
    await user.press(screen.getByLabelText('Módulo 17: Patrones rítmicos 1. Próximamente'));

    await user.press(screen.getByLabelText('Teoría'));
    expect(screen.getByText(/^La teoría del módulo 17/)).toBeTruthy();
    expect(mockPush).not.toHaveBeenCalled();
    await user.press(screen.getByText('Entendido'));

    await user.press(screen.getByLabelText('Ejercicios'));
    expect(screen.getByText(/^Los ejercicios del módulo 17/)).toBeTruthy();
    expect(mockPush).not.toHaveBeenCalled();
    await user.press(screen.getByText('Entendido'));
  });

  it('el módulo 3 abre su teoría y, en Ejercicios, el panel con la lección que toca', async () => {
    const user = userEvent.setup();
    await renderScreen();
    await user.press(screen.getByLabelText(/^Módulo 3: Figuras musicales/));

    await user.press(screen.getByLabelText('Teoría'));
    expect(mockPush).toHaveBeenCalledWith({
      pathname: '/lesson/theory',
      params: { module: 'figures' },
    });

    await user.press(screen.getByLabelText('Ejercicios (0 de 3 lecciones)'));
    expect(mockPush).toHaveBeenCalledTimes(1);
    await user.press(screen.getByLabelText('Empezar: Lección 1'));
    expect(mockPush).toHaveBeenLastCalledWith({
      pathname: '/lesson/practice',
      params: { module: 'figures', set: 'lesson1' },
    });
  });

  it('el panel propone la siguiente lección y deja repetir una hecha o saltar a la mixta', async () => {
    useLessonProgressStore.setState({
      modules: { figures: recordSet(EMPTY_PROGRESS, 'figures', 'lesson1', AT) },
    });
    const user = userEvent.setup();
    await renderScreen();
    await user.press(screen.getByLabelText(/^Módulo 3: Figuras musicales/));
    await user.press(screen.getByLabelText('Ejercicios (1 de 3 lecciones)'));
    expect(screen.getByLabelText('Empezar: Lección 2')).toBeTruthy();

    await user.press(screen.getByLabelText('Práctica mixta: Todas las figuras'));
    expect(screen.getByText('Practicar')).toBeTruthy();

    await user.press(screen.getByLabelText('Lección 1: Redonda, blanca y negra. Completada'));
    expect(screen.getByText('Repetir')).toBeTruthy();
    await user.press(screen.getByLabelText('Repetir: Lección 1'));
    expect(mockPush).toHaveBeenLastCalledWith({
      pathname: '/lesson/practice',
      params: { module: 'figures', set: 'lesson1' },
    });
  });

  it('tocar fuera del panel lo cierra sin entrar a ninguna lección', async () => {
    const user = userEvent.setup();
    await renderScreen();
    await user.press(screen.getByLabelText(/^Módulo 3: Figuras musicales/));
    await user.press(screen.getByLabelText('Ejercicios (0 de 3 lecciones)'));
    // Mientras sube no se cierra: en el navegador del celular, el clic que
    // sigue al toque que lo abrió cae sobre el fondo.
    await user.press(screen.getByLabelText('Cerrar'));
    expect(screen.getByText('Empezar')).toBeOnTheScreen();

    // En Jest no hay layout: se avisa a mano de que ya está medido.
    await fireEvent(screen.getByText('Empezar'), 'layout', {
      nativeEvent: { layout: { x: 0, y: 0, width: 320, height: 400 } },
    });
    await user.press(screen.getByLabelText('Cerrar'));
    expect(screen.queryByText('Empezar')).toBeNull();
    expect(mockPush).not.toHaveBeenCalled();
  });

  it('marca por separado la teoría leída y los ejercicios completados', async () => {
    useLessonProgressStore.setState({
      modules: { notes: completeTheory(EMPTY_PROGRESS, AT), pulse: DONE },
    });
    const user = userEvent.setup();
    await renderScreen();
    expect(screen.getByLabelText('Módulo 1: Las notas musicales. Teoría leída')).toBeTruthy();
    expect(
      screen.getByLabelText('Módulo 2: Pulso y tempo. Teoría leída y ejercicios completados'),
    ).toBeTruthy();

    await user.press(screen.getByLabelText(MODULE_1));
    expect(screen.getByLabelText('Teoría (leída)')).toBeTruthy();
    expect(screen.getByLabelText('Ejercicios')).toBeTruthy();
  });

  it('la cabecera lleva su nombre y no el engranaje, que vive en Librería', async () => {
    await renderScreen();
    expect(screen.getByText('Ruta')).toBeTruthy();
    expect(screen.queryByLabelText('Configuración')).toBeNull();
  });

  it('al venir de Ejercicios abre el módulo pedido, una sola vez', async () => {
    useStageSelectionStore.getState().openModule('intervals2');
    await renderScreen();
    expect(screen.getByLabelText('Cerrar módulo 12')).toBeTruthy();
    expect(useStageSelectionStore.getState()).toMatchObject({ pending: null, pendingModule: null });
  });

  it('tocar un módulo guarda su etapa como la última usada', async () => {
    const user = userEvent.setup();
    await renderScreen();

    await user.press(screen.getByLabelText('Módulo 11: Intervalos 1. Próximamente'));
    expect(useStageSelectionStore.getState().last).toBe(3);
  });

  it('completar el módulo que faltaba avisa, una sola vez, de qué ya se puede practicar', async () => {
    const user = userEvent.setup();
    const first = await renderScreen();
    await act(async () => useLessonProgressStore.setState({ modules: { notes: DONE } }));
    await user.press(
      await screen.findByLabelText(
        'Practicar Entonación de notas: Por ahora, solo el nivel 1',
        {},
        WAIT,
      ),
    );
    expect(mockPush).toHaveBeenCalledWith({
      pathname: '/exercise/levels',
      params: { mode: 'singNote', level: '1' },
    });
    await first.unmount();

    await renderScreen();
    await act(() => new Promise((resolve) => setTimeout(resolve, WAIT.timeout / 2)));
    expect(screen.queryByText('¡Ya puedes practicarlo!')).toBeNull();
  });
});
