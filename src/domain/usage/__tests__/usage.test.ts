import { generatePractice, LessonAnswer, LessonExercise } from '../../lessons';
import { createExercise, EXERCISE_LEVELS } from '../../ear-training';
import { seededRandom } from '../../random';
import { createSingingRound } from '../../singing';
import { intervalAnswerLog, lessonAnswerLog, singingAnswerLog } from '../answers';
import { noteCode } from '../codes';
import { ScaleRecord, SessionRecord } from '../records';
import { addScaleNote, SCALE_PAUSE_MS } from '../scalePractice';
import { continuesSession, SESSION_GAP_MS } from '../session';

const context = { position: 3, attempt: 1, durationMs: 4000, replays: 2 };
const START = Date.parse('2026-12-25T15:00:00.000Z');
const at = (ms: number) => new Date(START + ms);

describe('qué se respondió', () => {
  const notes = generatePractice('notes', 7);
  const detail = (exercise: LessonExercise, answer: LessonAnswer) =>
    lessonAnswerLog(exercise, answer, context);

  it('elegir una opción', () => {
    const exercise = notes[0];
    if (exercise.mechanic !== 'choice') throw new Error('es de elegir');
    const wrong = exercise.options.find(({ id }) => id !== exercise.answer)!.id;
    expect(detail(exercise, { kind: 'option', id: wrong })).toEqual({
      ...context,
      skill: 'NotaNombrar',
      result: 'Incorrecto',
      detail: { kind: 'lesson', expected: exercise.answer, given: wrong },
    });
  });

  it('ordenar notas guarda sus nombres, no el número de la ficha', () => {
    const exercise = notes[2];
    if (exercise.mechanic !== 'sequence') throw new Error('es de ordenar');
    const log = detail(exercise, { kind: 'sequence', ids: exercise.answer });
    expect(log.result).toBe('Correcto');
    expect(log.detail).toMatchObject({
      expected: expect.stringMatching(/^(DO|RE|MI|FA|SOL|LA|SI),/),
    });
    const [a, b, c] = exercise.answer;
    const swapped = detail(exercise, { kind: 'sequence', ids: [b, a, c] });
    expect(swapped.result).toBe('Incorrecto');
    expect(swapped.detail).not.toEqual(log.detail);
  });

  it('lo que no lleva orden se escribe siempre igual, y nada marcado no queda vacío', () => {
    const exercise = notes[14];
    const given = (ids: string[]) => detail(exercise, { kind: 'set', ids }).detail;
    expect(given(['low', 'high'])).toEqual(given(['high', 'low']));
    expect(given([])).toMatchObject({ given: 'Ninguna' });
  });

  it('un intervalo confundido con otro', () => {
    const exercise = createExercise({
      level: EXERCISE_LEVELS[0],
      kind: 'interval',
      random: seededRandom(1),
    });
    const wrong = exercise.options.find((id) => id !== exercise.answer)!;
    const log = intervalAnswerLog(exercise, wrong, context);
    expect(log).toMatchObject({ skill: 'IntervaloIdentificar', result: 'Incorrecto' });
    if (log.detail.kind !== 'interval') throw new Error('lleva su detalle');
    expect(log.detail.chosen).not.toBe(log.detail.correct);
  });

  it.each([
    [0, 'Correcto'],
    [-25.2, 'Correcto'],
    [40, 'Casi'],
    [-300, 'Incorrecto'],
  ])('cantar a %d cents es %s', (cents, result) => {
    const round = (kind: 'singInterval' | 'singNote') =>
      createSingingRound({ kind, levelNumber: 1, random: seededRandom(1) })[0];
    expect(singingAnswerLog(round('singInterval'), cents, context)).toMatchObject({
      skill: 'IntervaloEntonar',
      result,
      detail: { kind: 'singInterval', cents: Math.round(cents) },
    });
    expect(singingAnswerLog(round('singNote'), cents, context)).toMatchObject({
      skill: 'AcordeNotaEntonar',
      result,
      detail: { kind: 'singNote', inversion: 0 },
    });
  });
});

it('una sesión aguanta una pausa corta, no una larga ni un cambio de hora', () => {
  const session: SessionRecord = {
    id: 's',
    platform: 'Android',
    appVersion: '1.0.0',
    timeZone: 'America/Lima',
    startedAt: at(0).toISOString(),
    lastSeenAt: at(0).toISOString(),
  };
  expect(continuesSession(session, at(SESSION_GAP_MS))).toBe(true);
  expect(continuesSession(session, at(SESSION_GAP_MS + 1))).toBe(false);
  expect(continuesSession(session, at(-1000))).toBe(false);
});

describe('practicar una escala', () => {
  const major = { scale: 'EscalaMayorNatural', root: 'Do', sessionId: 's' } as const;
  let count = 0;
  const play = (
    current: ScaleRecord | null,
    ms: number,
    played: Parameters<typeof addScaleNote>[1] = major,
  ) => addScaleNote(current, played, at(ms), () => `id-${(count += 1)}`);

  it('dura de la primera nota a la última', () => {
    const first = play(null, 0);
    expect(first).toMatchObject({ notes: 1, durationMs: 0 });
    expect(play(play(first, 2000), 5000)).toEqual({ ...first, notes: 3, durationMs: 5000 });
  });

  it('otra escala, otra nota base, otra sesión o una pausa larga empiezan otra', () => {
    const first = play(null, 0);
    expect(play(first, 100, { ...major, scale: 'ArpegioMayor' }).id).not.toBe(first.id);
    expect(play(first, 100, { ...major, root: 'Re' }).id).not.toBe(first.id);
    expect(play(first, 100, { ...major, sessionId: 'otra' }).id).not.toBe(first.id);
    expect(play(first, SCALE_PAUSE_MS).id).toBe(first.id);
    expect(play(first, SCALE_PAUSE_MS + 1)).toMatchObject({ notes: 1, durationMs: 0 });
  });

  it('la nota base sale de su altura', () => {
    expect(noteCode({ letter: 'E', accidental: -1 })).toBe('MiBemol');
    expect(noteCode({ letter: 'C', accidental: 1 })).toBe('DoSostenido');
  });
});
