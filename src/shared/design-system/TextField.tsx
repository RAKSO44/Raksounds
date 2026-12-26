import { Ref, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, TextInputProps, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

import { hapticTap } from '@/shared/haptics';
import { borders, iconSizes, radii, spacing, typography, useTheme } from '@/shared/theme';

interface TextFieldProps extends Pick<
  TextInputProps,
  | 'autoCapitalize'
  | 'autoComplete'
  | 'keyboardType'
  | 'maxLength'
  | 'onChangeText'
  | 'onSubmitEditing'
  | 'returnKeyType'
  | 'textContentType'
  | 'value'
> {
  ref?: Ref<TextInput>;
  label: string;
  /** Ayuda bajo el campo; el error, si lo hay, ocupa su sitio. */
  hint?: string;
  error?: string | null;
  /** Oculta lo escrito y añade el botón para verlo. */
  password?: boolean;
}

/** Campo de texto estilo Duolingo: caja redondeada con el nombre siempre a la vista. */
export function TextField({ label, hint, error, password = false, ...input }: TextFieldProps) {
  const { colors } = useTheme();
  const [focused, setFocused] = useState(false);
  const [visible, setVisible] = useState(false);
  const hasError = error != null;
  const borderColor = hasError ? colors.danger : focused ? colors.secondary : colors.border;
  const note = error ?? hint;

  return (
    <View style={styles.root}>
      <Text style={[styles.label, { color: colors.textPrimary }]}>{label}</Text>
      <View style={[styles.box, { backgroundColor: colors.surface, borderColor }]}>
        <TextInput
          autoCapitalize="none"
          autoCorrect={false}
          submitBehavior={input.returnKeyType === 'next' ? 'submit' : 'blurAndSubmit'}
          {...input}
          accessibilityLabel={label}
          secureTextEntry={password && !visible}
          selectionColor={colors.secondary}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          style={[styles.input, { color: colors.textPrimary }]}
        />
        {password && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={visible ? 'Ocultar contraseña' : 'Ver contraseña'}
            hitSlop={spacing.sm}
            onPressIn={hapticTap}
            onPress={() => setVisible(!visible)}
          >
            <MaterialCommunityIcons
              name={visible ? 'eye-off' : 'eye'}
              size={iconSizes.lg}
              color={colors.textSecondary}
            />
          </Pressable>
        )}
      </View>
      {note != null && (
        <Text style={[styles.note, { color: hasError ? colors.dangerText : colors.textSecondary }]}>
          {note}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    gap: spacing.xs,
  },
  label: {
    ...typography.chip,
  },
  box: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: radii.md,
    borderWidth: borders.regular,
  },
  input: {
    ...typography.input,
    flex: 1,
    paddingVertical: spacing.md,
    // El foco ya lo marca el borde: sin el recuadro del navegador.
    outlineWidth: 0,
  },
  note: {
    ...typography.subtitle,
  },
});
