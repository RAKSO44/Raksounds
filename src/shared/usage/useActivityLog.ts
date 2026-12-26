import { useEffect, useState } from 'react';

import { activityCode, ActivityRef, createLocalId } from '@/domain/experience';
import { ActivityRecord, AnswerLog } from '@/domain/usage';
import { currentOwner } from '@/shared/account';

import { activeNow } from './activeClock';
import { onSessionTouch, touchSession } from './session';
import { saveUsage } from './usageStore';

export interface ActivityLog {
  /** Guarda una respuesta, reintentos incluidos. */
  readonly answer: (answer: AnswerLog) => void;
  /** Se llegó al final. Devuelve lo que comparte con su fila de experiencia. */
  readonly finish: () => { readonly id: string; readonly durationMs: number };
}

const open = new Set<string>();

/** Las actividades que se están haciendo ahora: todavía pueden cambiar. */
export function openActivityIds(): ReadonlySet<string> {
  return open;
}

interface ActivityPlan {
  readonly ref: ActivityRef;
  /** Ejercicios de la tanda (0 en una teoría). */
  readonly total: number;
  /** De dónde salieron los ejercicios (0 en una teoría). */
  readonly seed: number;
  readonly isReview: boolean;
}

function createActivityLog({ ref, total, seed, isReview }: ActivityPlan) {
  const id = createLocalId(Math.random);
  // Termina en el cajón donde empezó, el mismo de su sesión.
  const owner = currentOwner();
  const startedAt = activeNow();
  let record: ActivityRecord | null = null;
  let stopFollowing: (() => void) | null = null;

  const save = (changes: Partial<ActivityRecord> = {}) => {
    if (record === null) return;
    record = {
      ...record,
      ...changes,
      durationMs: Math.max(0, Math.round(activeNow() - startedAt)),
      endedAt: new Date().toISOString(),
    };
    saveUsage('activity', record, owner);
  };
  const close = () => {
    stopFollowing?.();
    stopFollowing = null;
    open.delete(id);
  };

  return {
    open: () => {
      const { id: sessionId } = touchSession();
      const at = new Date().toISOString();
      record ??= {
        id,
        sessionId,
        activity: activityCode(ref),
        // Hasta que se demuestre lo contrario: así, si la app se cierra de
        // golpe, lo último guardado ya dice lo que pasó.
        status: 'Abandonada',
        isReview,
        total,
        seed,
        durationMs: 0,
        startedAt: at,
        endedAt: at,
        answers: [],
      };
      save();
      open.add(id);
      stopFollowing = onSessionTouch(() => save());
    },
    leave: () => {
      if (stopFollowing === null) return;
      save();
      close();
    },
    answer: (answer: AnswerLog) => {
      if (record !== null) save({ answers: [...record.answers, answer] });
    },
    finish: () => {
      if (record?.status !== 'Terminada') save({ status: 'Terminada' });
      close();
      return { id, durationMs: record?.durationMs ?? 0 };
    },
  };
}

/**
 * Registra la actividad de esta pantalla: empieza al montarla y, si se
 * desmonta sin `finish`, queda como abandonada.
 */
export function useActivityLog(plan: ActivityPlan): ActivityLog {
  // Lo que se hace en una pantalla no cambia mientras vive.
  const [log] = useState(() => createActivityLog(plan));
  useEffect(() => {
    log.open();
    return log.leave;
  }, [log]);
  return log;
}
