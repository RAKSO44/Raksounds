import { act, renderHook } from '@testing-library/react-native';

import { useLoaded } from '../useLoaded';

describe('useLoaded', () => {
  it('está listo cuando el motor termina de cargar', async () => {
    const engine = { load: () => Promise.resolve() };
    const { result } = await renderHook(() => useLoaded(engine));
    await act(async () => undefined);
    expect(result.current).toBe(true);
  });

  it('si la carga falla no está listo, y la siguiente pantalla lo reintenta', async () => {
    const load = jest
      .fn()
      .mockRejectedValueOnce(new Error('sin audio'))
      .mockResolvedValue(undefined);
    const engine = { load };
    const first = await renderHook(() => useLoaded(engine));
    await act(async () => undefined);
    expect(first.result.current).toBe(false);

    const second = await renderHook(() => useLoaded(engine));
    await act(async () => undefined);
    expect(second.result.current).toBe(true);
  });
});
