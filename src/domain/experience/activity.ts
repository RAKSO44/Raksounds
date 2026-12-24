import { ExerciseKind, LevelScope } from '../ear-training';
import { ModuleId, PracticeSetId } from '../lessons';
import { SingingKind } from '../singing';

/** Los cuatro tipos de ejercicio de la sección Ejercicios. */
export type RoundKind = ExerciseKind | SingingKind;

/** Qué hizo el usuario, en los términos de la app. */
export type ActivityRef =
  | { readonly type: 'theory'; readonly module: ModuleId }
  /** `set` es la lección (o la mixta); `null` si la práctica del módulo es una sola. */
  | { readonly type: 'practice'; readonly module: ModuleId; readonly set: PracticeSetId | null }
  | {
      readonly type: 'round';
      readonly exercise: RoundKind;
      readonly level: number;
      readonly scope: LevelScope;
    };

/** Los conceptos por los que se ganan puntos (`T_ExperienciaConcepto.Codigo`). */
export type XpConcept = 'Base' | 'PrimeraVez' | 'Precision' | 'Correccion';

export interface XpAward {
  readonly concept: XpConcept;
  readonly points: number;
}
