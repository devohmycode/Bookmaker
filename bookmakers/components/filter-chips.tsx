import { useMemo } from 'react';
import { StyleSheet, Text, View, Pressable, ScrollView } from 'react-native';

import { useAppColors } from '@/store/ThemeContext';

interface FilterChipsProps {
  chips: string[];
  selected: string;
  onSelect: (chip: string) => void;
}

export function FilterChips({ chips, selected, onSelect }: FilterChipsProps) {
  const colors = useAppColors();

  const styles = useMemo(() => StyleSheet.create({
    container: {
      flexDirection: 'row',
      gap: 8,
      paddingHorizontal: 20,
      paddingTop: 2,
      paddingBottom: 8,
    },
    chip: {
      paddingHorizontal: 8,
      paddingVertical: 0,
      borderRadius: 8,
      backgroundColor: colors.surfaceLight,
    },
    chipActive: {
      backgroundColor: colors.surfaceElevated,
    },
    chipText: {
      color: colors.textSecondary,
      fontSize: 10,
      lineHeight: 18,
      fontWeight: '500',
    },
    chipTextActive: {
      color: colors.textPrimary,
    },
  }), [colors]);

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.container}
    >
      {chips.map((chip) => {
        const isActive = chip === selected;
        return (
          <Pressable
            key={chip}
            style={[styles.chip, isActive && styles.chipActive]}
            onPress={() => onSelect(chip)}
          >
            <Text style={[styles.chipText, isActive && styles.chipTextActive]}>
              {chip}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}
