import { SingingEvaluation, SingingExercise } from '@/domain/singing';
import { AnswerFeedbackSheet } from '@/shared/design-system';

import { liveTuningDetailLabel, singingDetailLabel, singingTitleLabel } from '../labels';
import { LiveTuning } from '../hooks/useLiveTuning';
import { useNoteFormatter } from '../hooks/useNoteFormatter';
import { LiveTuningGauge } from './LiveTuningGauge';
import { TuningGauge } from './TuningGauge';

interface SingingFeedbackProps {
  exercise: SingingExercise;
  /** Posición en la ronda: la aguja vuelve a salir del centro en cada ejercicio. */
  index: number;
  /** `null` mientras no se ha cantado: la hoja está abajo. */
  evaluation: SingingEvaluation | null;
  tuning: LiveTuning;
  bottomInset: number;
  onHeight: (height: number) => void;
}

/**
 * La hoja de corrección de la entonación. Muestra la lectura de la toma y, si
 * se reintenta, la misma barra pasa a seguir la voz en vivo.
 */
export function SingingFeedback({
  exercise,
  index,
  evaluation,
  tuning,
  bottomInset,
  onHeight,
}: SingingFeedbackProps) {
  const format = useNoteFormatter();
  const target = format(exercise.target);
  const common = { visible: evaluation !== null, bottomInset, onHeight };

  if (evaluation === null) {
    return <AnswerFeedbackSheet {...common} result="wrong" title="" detail="" />;
  }

  if (tuning.status !== 'idle') {
    const done = tuning.status === 'done';
    return (
      <AnswerFeedbackSheet
        {...common}
        result={done ? 'correct' : 'close'}
        title={done ? '¡Corregido!' : `Afina ${target}`}
        detail={liveTuningDetailLabel(tuning.status, tuning.cue)}
        accessory={
          <LiveTuningGauge
            position={tuning.position}
            held={tuning.held}
            inTune={done || tuning.cue === 'hold'}
            targetLabel={target}
          />
        }
      />
    );
  }

  return (
    <AnswerFeedbackSheet
      {...common}
      result={evaluation.verdict}
      title={singingTitleLabel(evaluation.verdict)}
      detail={
        tuning.failed
          ? 'No se pudo abrir el micrófono'
          : singingDetailLabel(exercise, evaluation, format)
      }
      accessory={
        <TuningGauge
          key={index}
          centsOff={evaluation.centsOff}
          verdict={evaluation.verdict}
          targetLabel={target}
        />
      }
    />
  );
}
