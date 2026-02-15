import { useMemo } from 'react';
import { StyleSheet, Pressable } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

import { useAppColors } from '@/store/ThemeContext';

interface FabProps {
  onPress?: () => void;
  icon?: string;
  variant?: 'default' | 'accent';
}

export function Fab({ onPress, icon = 'plus', variant = 'default' }: FabProps) {
  const colors = useAppColors();
  const isAccent = variant === 'accent';

  const styles = useMemo(() => StyleSheet.create({
    fab: {
      position: 'absolute',
      bottom: 16,
      right: 24,
      width: 56,
      height: 56,
      borderRadius: 16,
      alignItems: 'center',
      justifyContent: 'center',
      elevation: 6,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 3 },
      shadowOpacity: 0.3,
      shadowRadius: 6,
    },
    fabDefault: {
      backgroundColor: colors.fabBg,
    },
    fabAccent: {
      backgroundColor: colors.accent,
      borderRadius: 28,
    },
  }), [colors]);

  return (
    <Pressable
      style={[
        styles.fab,
        isAccent ? styles.fabAccent : styles.fabDefault,
      ]}
      onPress={onPress}
    >
      <MaterialCommunityIcons
        name={icon as any}
        size={28}
        color={isAccent ? '#FFFFFF' : colors.fabIcon}
      />
    </Pressable>
  );
}
