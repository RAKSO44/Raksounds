/**
 * Las tablas de la experiencia, tal como irán a Supabase: mismos nombres de
 * tabla y de columna que en `docs/base-de-datos/experiencia.md` (por eso van en
 * español y PascalCase, a diferencia del resto del código). Hoy viven en el
 * dispositivo; el día que pasen a Postgres, cada fila se sube tal cual.
 */

/** Columnas de auditoría: obligatorias y al final de toda tabla. */
export interface Auditoria {
  /** Borrado lógico: `true` vigente. */
  readonly Estado: boolean;
  readonly UsuarioCreacion: string;
  readonly UsuarioModificacion: string;
  readonly FechaCreacion: string;
  readonly FechaModificacion: string;
}

interface Catalogo extends Auditoria {
  readonly Id: number;
  readonly Codigo: string;
  readonly Nombre: string;
  readonly Descripcion: string;
  readonly Orden: number;
}

/** De qué parte de la app viene: la ruta del Home o Ejercicios. */
export type SeccionRow = Catalogo;

/** Qué clase de actividad es: teoría, lección, práctica, nivel… */
export type ActividadTipoRow = Catalogo;

/** Por qué se ganaron unos puntos: terminar, primera vez, precisión, corrección. */
export type ExperienciaConceptoRow = Catalogo;

/** Un módulo de la ruta o un tipo de ejercicio: lo que se compara en un informe. */
export interface ActividadGrupoRow extends Catalogo {
  readonly IdSeccion: number;
}

/** Cada cosa concreta que se puede hacer: "Lección 1" de Figuras, "Nivel 3" de Intervalos. */
export interface ActividadRow extends Catalogo {
  readonly IdActividadGrupo: number;
  readonly IdActividadTipo: number;
}

/** Una vez que el usuario terminó una actividad. No se modifica nunca. */
export interface ActividadRealizadaRow extends Auditoria {
  readonly Id: number;
  /** UUID creado en el dispositivo: evita duplicar la fila al sincronizarla. */
  readonly IdentificadorLocal: string;
  readonly IdActividad: number;
  /** "Reintentar fallos": continúa el intento anterior, no es uno nuevo. */
  readonly EsReintento: boolean;
  readonly TotalEjercicio: number;
  /** Aciertos a la primera (en un reintento, los fallos recuperados). */
  readonly TotalAcierto: number;
  /** Los "casi" de la entonación, que valen medio acierto. */
  readonly TotalCasi: number;
  /** Fallos corregidos dentro de la propia actividad. */
  readonly TotalCorregido: number;
  readonly DuracionMs: number;
  readonly FechaRealizacion: string;
  /** Día del usuario (yyyy-mm-dd), que no siempre es el de la fecha en UTC. */
  readonly FechaLocal: string;
}

/** Puntos ganados en una actividad por UN concepto. El total es la suma. */
export interface ExperienciaRow extends Auditoria {
  readonly Id: number;
  readonly IdActividadRealizada: number;
  readonly IdExperienciaConcepto: number;
  readonly Puntos: number;
}

export interface ExperienceDatabase {
  readonly T_Seccion: readonly SeccionRow[];
  readonly T_ActividadTipo: readonly ActividadTipoRow[];
  readonly T_ExperienciaConcepto: readonly ExperienciaConceptoRow[];
  readonly T_ActividadGrupo: readonly ActividadGrupoRow[];
  readonly T_Actividad: readonly ActividadRow[];
  readonly T_ActividadRealizada: readonly ActividadRealizadaRow[];
  readonly T_Experiencia: readonly ExperienciaRow[];
}

export const EMPTY_DATABASE: ExperienceDatabase = {
  T_Seccion: [],
  T_ActividadTipo: [],
  T_ExperienciaConcepto: [],
  T_ActividadGrupo: [],
  T_Actividad: [],
  T_ActividadRealizada: [],
  T_Experiencia: [],
};
