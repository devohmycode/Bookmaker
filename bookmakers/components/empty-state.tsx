import { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { useAppColors, useAppFont } from '@/store/ThemeContext';

interface EmptyStateProps {
  title: string;
  description: string;
}

export function EmptyState({ title, description }: EmptyStateProps) {
  const colors = useAppColors();
  const appFont = useAppFont();

  const styles = useMemo(() => StyleSheet.create({
    container: {
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: 60,
      paddingHorizontal: 40,
    },
    illustration: {
      width: 120,
      height: 100,
      marginBottom: 24,
      position: 'relative',
      alignItems: 'center',
      justifyContent: 'center',
    },
    card: {
      position: 'absolute',
      width: 60,
      height: 72,
      borderRadius: 8,
    },
    card1: {
      backgroundColor: '#3A7A6A',
      transform: [{ rotate: '-15deg' }],
      left: 10,
    },
    card2: {
      backgroundColor: '#8B5E3C',
      transform: [{ rotate: '0deg' }],
      zIndex: 1,
    },
    card3: {
      backgroundColor: '#2A6B6B',
      transform: [{ rotate: '15deg' }],
      right: 10,
    },
    title: {
      color: colors.textPrimary,
      fontSize: 18,
      ...(appFont.boldFamily
        ? { fontFamily: appFont.boldFamily, fontWeight: 'normal' as const }
        : { fontWeight: '500' as const }),
      textAlign: 'center',
      marginBottom: 12,
    },
    description: {
      color: colors.textSecondary,
      fontSize: 14,
      lineHeight: 20,
      textAlign: 'center',
      ...(appFont.regularFamily ? { fontFamily: appFont.regularFamily } : {}),
    },
  }), [colors, appFont]);

  return (
    <View style={styles.container}>
      <View style={styles.illustration}>
        <View style={[styles.card, styles.card1]} />
        <View style={[styles.card, styles.card2]} />
        <View style={[styles.card, styles.card3]} />
      </View>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.description}>{description}</Text>
    </View>
  );
}
