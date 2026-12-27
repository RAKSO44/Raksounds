import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import {
  cancelAnimation,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

import { MicButton } from '@/shared/design-system';
import { Callout } from '@/shared/guide';
import { controls, motion, spacing } from '@/shared/theme';

import { TuningGauge } from './TuningGauge';

/** Volumen de una voz inventada, para que las barras se muevan. */
const VOICE = [0.9, 0.45, 1, 0.6, 0.8, 0.3];
/** Casi en el centro: afinado. */
const DEMO_CENTS = 7;

/** Cómo se ve cantar: el micrófono oyendo y la aguja en la zona afinada. No abre el micrófono. */
export function GuideSinging() {
  const level = useSharedValue(0);
  useEffect(() => {
    level.value = withRepeat(
      withSequence(...VOICE.map((value) => withTiming(value, { duration: motion.demoVoice }))),
      -1,
      true,
    );
    return () => cancelAnimation(level);
  }, [level]);

  return (
    <View>
      <View
        pointerEvents="none"
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
      >
        <MicButton state="listening" level={level} onPress={() => undefined} />
      </View>
      <View style={styles.underMic}>
        <Callout point="up" side="left" inset={controls.guideArrowTipInset}>
          Canta en tu octava
        </Callout>
      </View>
      <View style={styles.gauge}>
        <TuningGauge centsOff={DEMO_CENTS} verdict="correct" targetLabel="G" />
      </View>
      <View style={styles.underGreen}>
        <Callout point="up" side="left" inset={0}>
          En lo verde, afinaste
        </Callout>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  // Centrado, el rótulo es más angosto que el micrófono: la flecha cae dentro de él.
  underMic: {
    alignSelf: 'center',
  },
  // La zona verde va del 25 % al 75 % de la barra.
  underGreen: {
    marginLeft: '32%',
  },
  gauge: {
    marginTop: spacing.md,
  },
});
