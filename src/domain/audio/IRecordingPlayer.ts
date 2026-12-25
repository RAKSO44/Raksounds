/**
 * Reproducción de lo que se acaba de cantar, para compararlo con la nota que
 * había que dar. La grabación vive SOLO en memoria: nunca se escribe a archivo
 * y se descarta al pasar de ejercicio.
 */

export interface Recording {
  /** Muestras mono en [-1, 1]. */
  readonly samples: Float32Array;
  readonly sampleRate: number;
}

export interface IRecordingPlayer {
  /**
   * Hace sonar la grabación desde el principio (corta la que estuviera
   * sonando). `onEnded` corre solo si llega al final, no al cortarla. Nunca
   * lanza, porque se llama desde un botón; devuelve `false` si no pudo sonar.
   */
  play(recording: Recording, onEnded: () => void): boolean;
  /** Corta la grabación. Idempotente. */
  stop(): void;
}
