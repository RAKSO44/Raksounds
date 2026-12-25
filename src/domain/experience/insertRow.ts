import { Auditoria, ExperienceDatabase } from './tables';

/**
 * El INSERT de la base local. El almacenamiento del dispositivo solo guarda
 * texto, así que lo que en Postgres hará el motor (identidad, FK, UNIQUE) se
 * comprueba aquí: una fila que Supabase rechazaría tampoco entra hoy.
 */

type TableName = keyof ExperienceDatabase;
type Row<T extends TableName> = ExperienceDatabase[T][number];
export type NewRow<T extends TableName> = Omit<Row<T>, 'Id' | keyof Auditoria>;

/** Quien escribe mientras no hay cuentas; con login lo pondrá `auth.uid()`. */
const LOCAL_USER = 'Local';

const FOREIGN_KEYS: Record<TableName, Readonly<Record<string, TableName>>> = {
  T_Seccion: {},
  T_ActividadTipo: {},
  T_ExperienciaConcepto: {},
  T_ActividadGrupo: { IdSeccion: 'T_Seccion' },
  T_Actividad: { IdActividadGrupo: 'T_ActividadGrupo', IdActividadTipo: 'T_ActividadTipo' },
  T_ActividadRealizada: { IdActividad: 'T_Actividad' },
  T_Experiencia: {
    IdActividadRealizada: 'T_ActividadRealizada',
    IdExperienciaConcepto: 'T_ExperienciaConcepto',
  },
};

const UNIQUE_KEYS: Record<TableName, readonly string[]> = {
  T_Seccion: ['Codigo'],
  T_ActividadTipo: ['Codigo'],
  T_ExperienciaConcepto: ['Codigo'],
  T_ActividadGrupo: ['Codigo'],
  T_Actividad: ['Codigo'],
  T_ActividadRealizada: ['IdentificadorLocal'],
  T_Experiencia: ['IdActividadRealizada', 'IdExperienciaConcepto'],
};

export interface InsertResult {
  readonly database: ExperienceDatabase;
  readonly id: number;
}

/** Añade una fila y devuelve la base nueva con el Id asignado. Lanza si rompe una FK o un UNIQUE. */
export function insertRow<T extends TableName>(
  database: ExperienceDatabase,
  table: T,
  values: NewRow<T>,
  at: string,
): InsertResult {
  // Vistas por nombre de columna: las claves salen de las tablas de arriba.
  const fields = values as Readonly<Record<string, unknown>>;
  const rows = database[table] as readonly unknown[] as readonly Readonly<
    Record<string, unknown>
  >[];

  for (const [column, target] of Object.entries(FOREIGN_KEYS[table])) {
    if (!database[target].some((row) => row.Id === fields[column])) {
      throw new Error(`FK_${table}: ${column} = ${String(fields[column])} no existe en ${target}`);
    }
  }
  const unique = UNIQUE_KEYS[table];
  if (rows.some((row) => unique.every((column) => row[column] === fields[column]))) {
    throw new Error(`UQ_${table}: ya existe una fila con el mismo ${unique.join(' + ')}`);
  }

  // Nunca se borran filas (Estado es el borrado lógico): la última tiene el Id mayor.
  const id = (database[table].at(-1)?.Id ?? 0) + 1;
  const row = {
    Id: id,
    ...values,
    Estado: true,
    UsuarioCreacion: LOCAL_USER,
    UsuarioModificacion: LOCAL_USER,
    FechaCreacion: at,
    FechaModificacion: at,
  };
  return { database: { ...database, [table]: [...database[table], row] }, id };
}
