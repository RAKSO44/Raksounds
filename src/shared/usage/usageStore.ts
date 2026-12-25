import { ActivityRecord, ScaleRecord, SessionRecord } from '@/domain/usage';
import { usageStorage } from '@/shared/storage';

/** Los registros por tipo, con el prefijo de su clave. */
interface UsageRecords {
  readonly session: SessionRecord;
  readonly activity: ActivityRecord;
  readonly scale: ScaleRecord;
}

/** Guarda un registro, o lo reemplaza si ya estaba. */
export function saveUsage<T extends keyof UsageRecords>(type: T, record: UsageRecords[T]): void {
  usageStorage.set(`${type}/${record.id}`, JSON.stringify(record));
}

/** Todo lo guardado de un tipo, sin orden: es lo que se subirá al tener cuenta. */
export function storedUsage<T extends keyof UsageRecords>(type: T): UsageRecords[T][] {
  return (
    usageStorage
      .keys()
      .filter((key) => key.startsWith(`${type}/`))
      .map((key) => usageStorage.get(key))
      .filter((raw) => raw !== null)
      // Bajo este prefijo solo escribe `saveUsage`, con este mismo tipo.
      .map((raw) => JSON.parse(raw) as UsageRecords[T])
  );
}
