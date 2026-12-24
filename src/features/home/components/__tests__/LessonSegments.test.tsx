import { StyleSheet } from 'react-native';
import { render, screen } from '@testing-library/react-native';

import { lightColors, ThemeProvider } from '@/shared/theme';

import { LessonSegments } from '../LessonSegments';

async function segmentColors(lessons: readonly boolean[]) {
  await render(<LessonSegments lessons={lessons} />, { wrapper: ThemeProvider });
  const row = screen.toJSON();
  if (row === null || Array.isArray(row)) throw new Error('Se esperaba una sola fila');
  return (row.children ?? []).map((segment) => {
    if (typeof segment === 'string') throw new Error('Se esperaba una rayita');
    return StyleSheet.flatten(segment.props.style).backgroundColor;
  });
}

describe('LessonSegments', () => {
  it('dora la rayita de la lección hecha, no la primera', async () => {
    const { warning, progressShine } = lightColors;
    expect(await segmentColors([false, true, false])).toEqual([
      progressShine,
      warning,
      progressShine,
    ]);
  });
});
