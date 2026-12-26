import { StyleSheet, View } from 'react-native';

import { InstrumentCode, INSTRUMENTS } from '@/domain/account';
import { PushButton } from '@/shared/design-system';
import { spacing } from '@/shared/theme';

interface InstrumentPickerProps {
  selected: readonly InstrumentCode[];
  onChange: (selected: readonly InstrumentCode[]) => void;
}

/** Los instrumentos que toca: se pueden marcar varios. */
export function InstrumentPicker({ selected, onChange }: InstrumentPickerProps) {
  return (
    <View style={styles.list}>
      {INSTRUMENTS.map(({ code, name }) => {
        const isSelected = selected.includes(code);
        return (
          <PushButton
            key={code}
            variant="selectable"
            tone="secondary"
            size="compact"
            label={name}
            selected={isSelected}
            yieldsToScroll
            onPress={() =>
              onChange(isSelected ? selected.filter((item) => item !== code) : [...selected, code])
            }
          />
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  list: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
});
