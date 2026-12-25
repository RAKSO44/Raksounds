import { Text } from 'react-native';
import { act } from '@testing-library/react-native';
import { router as plainRouter, Stack } from 'expo-router';
import { renderRouter } from 'expo-router/testing-library';

import { useScreenRouter } from '../useScreenRouter';

type ScreenRouter = ReturnType<typeof useScreenRouter>;

/** El router de cada pantalla montada, como lo tendrían sus botones. */
const routers: Record<string, ScreenRouter> = {};

function screenNamed(name: string) {
  return function Screen() {
    const router = useScreenRouter();
    routers[name] = router;
    return <Text>{name}</Text>;
  };
}

/** Dos toques seguidos: dos eventos distintos, el segundo antes de la transición. */
async function doubleTap(press: () => void) {
  await act(async () => press());
  await act(async () => press());
}

describe('useScreenRouter', () => {
  let app: ReturnType<typeof renderRouter>;
  const stackOf = () => app.getRouterState()?.routes[0].state?.routes.map(({ name }) => name);

  beforeEach(async () => {
    app = renderRouter({
      _layout: () => <Stack />,
      index: screenNamed('index'),
      settings: screenNamed('settings'),
      credits: screenNamed('credits'),
    });
    // Con RNTL 14 el render es asíncrono, aunque el tipo de Expo Router no lo diga.
    await app;
  });

  it('sin él, un doble toque la abre dos veces', async () => {
    await doubleTap(() => plainRouter.push('/settings'));
    expect(stackOf()).toEqual(['index', 'settings', 'settings']);
  });

  it('un doble toque abre la pantalla una sola vez', async () => {
    await doubleTap(() => routers.index.push('/settings'));
    expect(stackOf()).toEqual(['index', 'settings']);
  });

  it('un doble toque en "Volver" retrocede una sola pantalla', async () => {
    await act(async () => routers.index.push('/settings'));
    await act(async () => routers.settings.push('/credits'));
    await doubleTap(() => routers.credits.back());
    expect(stackOf()).toEqual(['index', 'settings']);
  });

  it('al volver, la pantalla navega de nuevo', async () => {
    await doubleTap(() => routers.index.push('/settings'));
    await act(async () => routers.settings.back());
    await doubleTap(() => routers.index.push('/credits'));
    expect(stackOf()).toEqual(['index', 'credits']);
  });
});
