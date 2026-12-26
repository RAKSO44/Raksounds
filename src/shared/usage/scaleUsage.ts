import { createLocalId } from '@/domain/experience';
import { NoteName, ScaleType } from '@/domain/music-theory';
import { addScaleNote, noteCode, SCALE_CODES, ScaleRecord } from '@/domain/usage';

import { onOwnerChange } from '@/shared/account';

import { touchSession } from './session';
import { saveUsage } from './usageStore';

let current: ScaleRecord | null = null;
onOwnerChange(() => {
  current = null;
});

/** Anota que sonó una nota de la Librería con esta escala elegida. */
export function recordScaleNote(scale: ScaleType, root: NoteName): void {
  const { id: sessionId } = touchSession();
  current = addScaleNote(
    current,
    { scale: SCALE_CODES[scale], root: noteCode(root), sessionId },
    new Date(),
    () => createLocalId(Math.random),
  );
  saveUsage('scale', current);
}
