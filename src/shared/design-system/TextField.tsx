import { Ref, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, TextInputProps, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

import { hapticTap } from '@/shared/haptics';
import { useOptionalTooltip } from './TooltipHost';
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
  /** Marca roja junto al nombre; al tocarla sale "Obligatorio". */
  required?: boolean;
}

/** Campo de texto estilo Duolingo: caja redondeada con el nombre siempre a la vista. */
export function TextField({
  label,
  hint,
  error,
  password = false,
  required = false,
  value,
  ...input
}: TextFieldProps) {
  const { colors } = useTheme();
  const [focused, setFocused] = useState(false);
  const [visible, setVisible] = useState(false);
  const [initialValue] = useState(value);
  // Una contraseña no recibe de vuelta lo que se escribe: en Android, React Native
  // reescribiría el campo en cada letra y la última se ocultaría al instante.
  const content = password ? { defaultValue: initialValue } : { value };
  const hasError = error != null;
  const borderColor = hasError ? colors.danger : focused ? colors.secondary : colors.border;
  const note = error ?? hint;

  return (
    <View style={styles.root}>
      <View style={styles.name}>
        <Text style={[styles.label, { color: colors.textPrimary }]}>{label}</Text>
        {required && <RequiredMark field={label} />}
      </View>
      <View style={[styles.box, { backgroundColor: colors.surface, borderColor }]}>
        <TextInput
          autoCapitalize="none"
          autoCorrect={false}
          submitBehavior={input.returnKeyType === 'next' ? 'submit' : 'blurAndSubmit'}
          {...input}
          {...content}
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

function RequiredMark({ field }: { field: string }) {
  const { colors } = useTheme();
  const tooltip = useOptionalTooltip();
  const anchor = useRef<View>(null);
  return (
    <Pressable
      ref={anchor}
      accessibilityRole="button"
      accessibilityLabel={`${field}: obligatorio`}
      hitSlop={spacing.md}
      onPressIn={hapticTap}
      onPress={() => tooltip?.toggle(field, anchor.current, 'Obligatorio')}
    >
      <MaterialCommunityIcons name="asterisk" size={iconSizes.xs} color={colors.danger} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: {
    gap: spacing.xs,
  },
  name: {
    flexDirection: 'row',
    alignItems: 'center',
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
    // El foco ya lo marca el borde: sin el recuadro del navegador, que con su
    // estilo automático ignora el grosor 0.
    outlineStyle: 'solid',
    outlineWidth: 0,
  },
  note: {
    ...typography.subtitle,
  },
});
