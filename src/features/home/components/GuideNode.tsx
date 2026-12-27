import { StyleSheet, Text, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

import { PushButtonTone, resolveTone } from '@/shared/design-system';
import {
  controls,
  elevation,
  iconSizes,
  radii,
  spacing,
  typography,
  useTheme,
} from '@/shared/theme';

import { moduleIcon } from '../labels';

const D = controls.moduleNodeSize;

interface GuideNodeProps {
  tone: PushButtonTone;
  theory: boolean;
  practice: boolean;
  label: string;
}

/** Un módulo de la ruta tal como se ve con ese progreso (dibujo de la guía). */
export function GuideNode({ tone, theory, practice, label }: GuideNodeProps) {
  const { colors } = useTheme();
  const stage = resolveTone(tone, colors);
  return (
    <View accessible accessibilityLabel={label} style={styles.root}>
      <View style={[styles.lip, { backgroundColor: theory ? colors.warningShadow : stage.lip }]}>
        <View style={[styles.face, { backgroundColor: practice ? colors.warning : stage.face }]}>
          <MaterialCommunityIcons
            name={moduleIcon('notes')}
            size={iconSizes.xl}
            color={practice ? colors.textOnWarning : stage.onFace}
          />
        </View>
      </View>
      <Text style={[styles.label, { color: colors.textPrimary }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    alignItems: 'center',
    gap: spacing.sm,
  },
  lip: {
    paddingBottom: elevation.nodeLip,
    borderRadius: radii.pill,
  },
  face: {
    width: D,
    height: D,
    borderRadius: D / 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    ...typography.chip,
    textAlign: 'center',
  },
});
