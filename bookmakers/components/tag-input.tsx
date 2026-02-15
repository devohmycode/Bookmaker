import { useMemo, useState } from 'react';
import { StyleSheet, Text, TextInput, View, Pressable } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

import { useAppColors } from '@/store/ThemeContext';

interface TagInputProps {
  tags: string[];
  onChange: (tags: string[]) => void;
}

export function TagInput({ tags, onChange }: TagInputProps) {
  const [inputValue, setInputValue] = useState('');
  const colors = useAppColors();

  const styles = useMemo(() => StyleSheet.create({
    container: {
      gap: 8,
    },
    tagsRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 8,
    },
    chip: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      backgroundColor: colors.tagBg,
      borderWidth: 1,
      borderColor: colors.tagBorder,
      borderRadius: 6,
      paddingHorizontal: 10,
      paddingVertical: 5,
    },
    chipText: {
      color: colors.textSecondary,
      fontSize: 13,
    },
    input: {
      backgroundColor: colors.surface,
      borderRadius: 10,
      paddingHorizontal: 14,
      paddingVertical: 10,
      color: colors.textPrimary,
      fontSize: 14,
    },
  }), [colors]);

  const addTag = (text: string) => {
    const tag = text.trim().toLowerCase();
    if (tag && !tags.includes(tag)) {
      onChange([...tags, tag]);
    }
    setInputValue('');
  };

  const removeTag = (tag: string) => {
    onChange(tags.filter((t) => t !== tag));
  };

  const handleSubmit = () => {
    if (inputValue.trim()) addTag(inputValue);
  };

  const handleChangeText = (text: string) => {
    if (text.endsWith(',') || text.endsWith(' ')) {
      const tag = text.slice(0, -1);
      if (tag.trim()) addTag(tag);
    } else {
      setInputValue(text);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.tagsRow}>
        {tags.map((tag) => (
          <View key={tag} style={styles.chip}>
            <Text style={styles.chipText}>{tag}</Text>
            <Pressable onPress={() => removeTag(tag)} hitSlop={4}>
              <MaterialCommunityIcons
                name="close"
                size={14}
                color={colors.textSecondary}
              />
            </Pressable>
          </View>
        ))}
      </View>
      <TextInput
        style={styles.input}
        value={inputValue}
        onChangeText={handleChangeText}
        onSubmitEditing={handleSubmit}
        placeholder="Ajouter un tag..."
        placeholderTextColor={colors.textTertiary}
        autoCapitalize="none"
        autoCorrect={false}
        returnKeyType="done"
      />
    </View>
  );
}
