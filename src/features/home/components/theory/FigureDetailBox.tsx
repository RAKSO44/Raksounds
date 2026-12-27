import { useEffect, useRef } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { Easing, FadeIn, LinearTransition } from 'react-native-reanimated';

import { figureById, FigureId } from '@/domain/rhythm';
import { useTooltip } from '@/shared/design-system';
import { borders, motion, radii, spacing, typography, useTheme } from '@/shared/theme';

import { DetailBlock, FIGURE_DETAILS } from './figureDetails';
import { FigurePortion } from './FigurePortion';
import { RichText } from './RichText';

/**
 * Recuadro discontinuo bajo la tabla de figuras: invita a elegir una y,
 * elegida, cuenta lo esencial de ella. Al elegir una, si el recuadro queda
 * por debajo de lo visible, la hoja baja suave hasta mostrarlo.
 */
interface FigureDetailBoxProps {
  figure: FigureId | null;
  /** Lo que se cuenta de cada una (las figuras, por defecto; o sus silencios). */
  details?: Record<FigureId, readonly DetailBlock[]>;
  /** El título del detalle ("Blanca", "Silencio de blanca"). */
  titleOf?: (figure: FigureId) => string;
  /** La invitación mientras no hay ninguna elegida. */
  prompt?: string;
}

const figureName = (figure: FigureId) => figureById(figure).name;

export function FigureDetailBox({
  figure,
  details = FIGURE_DETAILS,
  titleOf = figureName,
  prompt = 'Selecciona una figura musical para ver su detalle',
}: FigureDetailBoxProps) {
  const { colors } = useTheme();
  const { reveal } = useTooltip();
  const box = useRef<View>(null);
  // Elegida una figura, el recuadro se revela al medirse ya con su texto nuevo.
  const pending = useRef(false);

  useEffect(() => {
    if (figure === null) return;
    pending.current = true;
    // Si el texto nuevo mide lo mismo no habrá onLayout: se revela igual.
    const frame = requestAnimationFrame(() => reveal(box.current));
    return () => cancelAnimationFrame(frame);
  }, [figure, reveal]);

  return (
    // El recuadro cambia de alto deslizándose, nunca de golpe.
    <Animated.View layout={SETTLE} style={[styles.box, { borderColor: colors.border }]}>
      <View
        ref={box}
        onLayout={() => {
          if (!pending.current) return;
          pending.current = false;
          reveal(box.current);
        }}
      >
        {figure === null ? (
          <Animated.View key="empty" entering={FadeIn.duration(motion.enter)} style={styles.empty}>
            <Text style={[styles.prompt, { color: colors.textSecondary }]}>{prompt}</Text>
          </Animated.View>
        ) : (
          <View accessibilityLiveRegion="polite" style={styles.detail}>
            <Animated.Text
              key={`title-${figure}`}
              entering={FadeIn.duration(motion.enter)}
              style={[styles.title, { color: colors.brandText }]}
            >
              {titleOf(figure)}
            </Animated.Text>
            {/* Los párrafos de la figura nueva entran con un fundido. La pizza
                y la barra son SIEMPRE las mismas (misma `key`): pasan de una
                figura a otra animando, no se cambian por otras. */}
            {details[figure].map((block, index) =>
              'portion' in block ? (
                <Animated.View key="portion" layout={SETTLE}>
                  <FigurePortion figure={block.portion} />
                </Animated.View>
              ) : (
                <Animated.View
                  key={`${figure}-${index}`}
                  entering={FadeIn.duration(motion.enter)}
                  layout={SETTLE}
                >
                  <RichText segments={block} />
                </Animated.View>
              ),
            )}
          </View>
        )}
      </View>
    </Animated.View>
  );
}

/** Lo que se mueve al cambiar de figura llega a su sitio con curva de salida. */
const SETTLE = LinearTransition.duration(motion.portion).easing(Easing.out(Easing.cubic));

const styles = StyleSheet.create({
  box: {
    borderWidth: borders.regular,
    borderStyle: 'dashed',
    borderRadius: radii.lg,
    padding: spacing.md,
  },
  empty: {
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.md,
  },
  prompt: {
    ...typography.chip,
    flexShrink: 0,
    textAlign: 'center',
  },
  detail: {
    gap: spacing.sm,
  },
  title: {
    ...typography.question,
    flexShrink: 0,
  },
});
