import { useMemo } from 'react';
import { StyleSheet, View, Pressable } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

import { useAppColors } from '@/store/ThemeContext';
import { BOOKMARK_COLORS } from '@/types/bookmark';

interface ColorPickerProps {
  value?: string;
  onChange: (color: string | undefined) => void;
}

export function ColorPicker({ value, onChange }: ColorPickerProps) {
  const colors = useAppColors();

  const styles = useMemo(() => StyleSheet.create({
    container: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 10,
    },
    swatch: {
      width: 36,
      height: 36,
      borderRadius: 18,
      alignItems: 'center',
      justifyContent: 'center',
    },
    swatchNone: {
      width: 36,
      height: 36,
      borderRadius: 18,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: colors.surfaceLight,
      borderWidth: 2,
      borderColor: colors.separator,
    },
    selected: {
      borderWidth: 3,
      borderColor: colors.textPrimary,
    },
  }), [colors]);

  return (
    <View style={styles.container}>
      {/* "None" option — revert to default */}
      <Pressable
        style={[styles.swatchNone, !value && styles.selected]}
        onPress={() => onChange(undefined)}
      >
        <MaterialCommunityIcons name="close" size={16} color={colors.textTertiary} />
      </Pressable>

      {BOOKMARK_COLORS.map((c) => {
        const isSelected = value === c;
        return (
          <Pressable
            key={c}
            style={[styles.swatch, { backgroundColor: c }, isSelected && styles.selected]}
            onPress={() => onChange(c)}
          >
            {isSelected && (
              <MaterialCommunityIcons name="check" size={18} color="#FFFFFF" />
            )}
          </Pressable>
        );
      })}
    </View>
  );
}
