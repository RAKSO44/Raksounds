import { useCallback, useState } from 'react';
import { View } from 'react-native';

import {
  completeTheory,
  EMPTY_PROGRESS,
  ModuleProgress,
  PathModule,
  STAGES,
} from '@/domain/lessons';
import { Callout } from '@/shared/guide';
import { stageTone } from '@/shared/lesson-progress';
import { controls, spacing } from '@/shared/theme';

import { LessonPath, ModuleRow } from './ModuleRow';

const STAGE = STAGES[0];
const MODULE = STAGE.modules[0];
/** Del borde de la tarjeta al centro de sus botones, y al del círculo cerrado. */
const BUTTON_INSET = spacing.sm + controls.moduleCardButtonWidth / 2;
const NODE_INSET = controls.moduleNodeSize / 2;

/**
 * El primer módulo de la ruta, de verdad pero de prueba: se abre, se cierra y sus
 * botones se vuelven dorados al tocarlos, sin guardar nada.
 */
export function GuideModule() {
  const [open, setOpen] = useState(true);
  const [width, setWidth] = useState(0);
  const [progress, setProgress] = useState<ModuleProgress>(EMPTY_PROGRESS);

  const toggle = useCallback(() => setOpen((now) => !now), []);
  const complete = useCallback((path: LessonPath, _module: PathModule) => {
    setProgress((now) =>
      path === '/lesson/theory' ? completeTheory(now, '') : { ...now, practiceCompleted: true },
    );
  }, []);

  return (
    <View onLayout={(event) => setWidth(event.nativeEvent.layout.width)}>
      {open ? (
        <Callout point="down" side="right" inset={BUTTON_INSET}>
          Teoría: aprende el tema
        </Callout>
      ) : (
        <Callout point="down" side="left" inset={NODE_INSET}>
          Tócalo para abrirlo
        </Callout>
      )}
      {width > 0 && (
        <ModuleRow
          module={MODULE}
          upcoming={false}
          stageIndex={0}
          tone={stageTone(STAGE.number)}
          open={open}
          lessonProgress={progress}
          visible
          width={width}
          onToggle={toggle}
          onOpenLesson={complete}
        />
      )}
      {open && (
        <Callout point="up" side="right" inset={BUTTON_INSET}>
          Ejercicios: ponlo en práctica
        </Callout>
      )}
    </View>
  );
}
