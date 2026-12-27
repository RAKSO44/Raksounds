import { StyleSheet } from 'react-native';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';

import { TipCard } from '@/shared/design-system';
import { controls, motion, spacing } from '@/shared/theme';

/** Pegado al borde: la punta queda bajo el ícono sin tocar la esquina redondeada. */
const LEFT = spacing.xs;

/** El globo que sale bajo la cabecera de Perfil al tocarla sin sesión. */
export function SignInTip({ onClose }: { onClose: () => void }) {
  return (
    <Animated.View
      entering={FadeIn.duration(motion.enter)}
      exiting={FadeOut.duration(motion.exit)}
      style={styles.root}
    >
      <TipCard
        text="Inicia sesión"
        wide={false}
        left={0}
        // Señala el centro del ícono de la cabecera.
        arrowLeft={spacing.md - LEFT + (controls.appIconSize - controls.tooltipArrowSize) / 2}
        onClose={onClose}
      />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  root: {
    position: 'absolute',
    top: controls.tooltipArrowSize / 2 + spacing.xs,
    left: LEFT,
    zIndex: 1,
  },
});
