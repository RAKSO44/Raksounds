import { ActivityRecord, ScaleRecord, SessionRecord } from '@/domain/usage';
import { currentOwner, Owner } from '@/shared/account';
import { usageStorage } from '@/shared/storage';

/** Los registros por tipo, con el prefijo de su clave. */
interface UsageRecords {
  readonly session: SessionRecord;
  readonly activity: ActivityRecord;
  readonly scale: ScaleRecord;
}

/** Los de una cuenta empiezan por "@"; los hechos sin cuenta, por su tipo. */
const ACCOUNT_MARK = '@';
const drawerOf = (owner: Owner) => (owner === null ? '' : `${ACCOUNT_MARK}${owner}/`);

/** Guarda un registro, o lo reemplaza si ya estaba. */
export function saveUsage<T extends keyof UsageRecords>(
  type: T,
  record: UsageRecords[T],
  owner: Owner = currentOwner(),
): void {
  usageStorage.set(`${drawerOf(owner)}${type}/${record.id}`, JSON.stringify(record));
}

/** Todo lo guardado de un tipo por el dueño actual, sin orden: es lo que se subirá. */
export function storedUsage<T extends keyof UsageRecords>(type: T): UsageRecords[T][] {
  const prefix = `${drawerOf(currentOwner())}${type}/`;
  return (
    usageStorage
      .keys()
      .filter((key) => key.startsWith(prefix))
      .map((key) => usageStorage.get(key))
      .filter((raw) => raw !== null)
      // Bajo este prefijo solo escribe `saveUsage`, con este mismo tipo.
      .map((raw) => JSON.parse(raw) as UsageRecords[T])
  );
}

/** Pasa el uso sin cuenta a la cuenta con la que se entró. */
export function adoptAnonymousUsage(): void {
  const drawer = drawerOf(currentOwner());
  if (drawer === '') return;
  for (const key of usageStorage.keys()) {
    if (key.startsWith(ACCOUNT_MARK)) continue;
    const raw = usageStorage.get(key);
    if (raw === null) continue;
    usageStorage.set(drawer + key, raw);
    // En web puede no haber espacio: lo que no se copió no se borra.
    if (usageStorage.get(drawer + key) === raw) usageStorage.remove(key);
  }
}

/** Quita un registro ya subido, salvo que haya cambiado mientras se subía. */
export function discardUsage<T extends keyof UsageRecords>(
  type: T,
  record: UsageRecords[T],
  owner: Owner,
): void {
  const key = `${drawerOf(owner)}${type}/${record.id}`;
  if (usageStorage.get(key) === JSON.stringify(record)) usageStorage.remove(key);
}

/** Quita todo el uso de una cuenta que ya no está abierta. */
export function dropUsage(owner: string): void {
  if (owner === currentOwner()) return;
  const drawer = drawerOf(owner);
  usageStorage
    .keys()
    .filter((key) => key.startsWith(drawer))
    .forEach((key) => usageStorage.remove(key));
}
