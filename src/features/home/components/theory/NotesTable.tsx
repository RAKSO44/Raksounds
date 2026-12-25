import { useRef } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

import { NOTE_LETTERS, NOTE_NAMES, noteClip } from '@/domain/lessons';
import { PushButton } from '@/shared/design-system';
import { borders, iconSizes, radii, spacing, typography, useTheme } from '@/shared/theme';

import { useClipPlayer } from '../../hooks/useClipPlayer';
import { useTooltip } from './TooltipHost';

/** Las columnas de la tabla y lo que explica cada título al tocarlo. */
const COLUMNS = [
  { title: 'Nota', tip: 'El nombre' },
  {
    title: 'Cifrado',
    tip: 'El sistema universal de nombramiento',
  },
  { title: 'Sonido', tip: 'Toca el altavoz para escucharla.' },
] as const;

/**
 * Las siete notas naturales: nombre, cifrado y un botón para oírla (solo
 * suena: ni la fila ni el botón cambian de color). Cada título de columna
 * explica qué es al tocarlo.
 */
export function NotesTable() {
  const { colors } = useTheme();
  const player = useClipPlayer();
  const play = (index: number) => player.play(noteClip(index));

  return (
    <View style={[styles.table, { borderColor: colors.border, backgroundColor: colors.surface }]}>
      <View style={[styles.row, styles.headerRow, { borderBottomColor: colors.border }]}>
        {COLUMNS.map((column, index) => (
          <HeaderCell
            key={column.title}
            title={column.title}
            tip={column.tip}
            last={index === COLUMNS.length - 1}
          />
        ))}
      </View>

      {NOTE_NAMES.map((name, index) => (
        <View key={name} style={styles.row}>
          <View style={[styles.cell, { borderRightColor: colors.border }]}>
            <Text style={[styles.name, { color: colors.textPrimary }]}>{name}</Text>
          </View>
          <View style={[styles.cell, { borderRightColor: colors.border }]}>
            <Text style={[styles.name, { color: colors.brandText }]}>{NOTE_LETTERS[index]}</Text>
          </View>
          <View style={[styles.cell, styles.lastCell]}>
            <PushButton
              variant="selectable"
              size="compact"
              icon="volume-high"
              accessibilityLabel={`Escuchar ${name}`}
              // `PushButton` se alinea al inicio por defecto: aquí va al centro de su columna.
              style={styles.listen}
              onPressIn={() => play(index)}
            />
          </View>
        </View>
      ))}
    </View>
  );
}

function HeaderCell({ title, tip, last }: { title: string; tip: string; last: boolean }) {
  const { colors } = useTheme();
  const tooltip = useTooltip();
  const ref = useRef<View>(null);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`¿Qué es ${title.toLowerCase()}?`}
      onPress={() => tooltip.toggle(title, ref.current, tip)}
      style={[styles.cell, last ? styles.lastCell : { borderRightColor: colors.border }]}
    >
      <View ref={ref} style={styles.header}>
        <Text style={[styles.headerText, { color: colors.textSecondary }]}>{title}</Text>
        <MaterialCommunityIcons
          name="information-outline"
          size={iconSizes.xs}
          color={colors.brandText}
        />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  table: {
    borderWidth: borders.regular,
    borderRadius: radii.lg,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
  },
  headerRow: {
    borderBottomWidth: borders.regular,
  },
  cell: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.sm,
    borderRightWidth: borders.regular,
  },
  lastCell: {
    borderRightWidth: 0,
  },
  listen: {
    alignSelf: 'center',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  headerText: {
    ...typography.sectionLabel,
    flexShrink: 0,
  },
  name: {
    ...typography.note,
    flexShrink: 0,
  },
});
