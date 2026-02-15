import { useMemo } from 'react';
import { StyleSheet, Text, View, Pressable, useWindowDimensions } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

import { useAppColors, useAppFont } from '@/store/ThemeContext';
import type { CollectionStyle } from '@/constants/theme';

// Rotating icons for visual variety
const COLLECTION_ICONS: { name: string; bg: string }[] = [
  { name: 'folder', bg: '#3B82F6' },
  { name: 'palette', bg: '#8B5CF6' },
  { name: 'earth', bg: '#6B7280' },
  { name: 'book-open-variant', bg: '#6B7280' },
  { name: 'folder-open', bg: '#9CA3AF' },
  { name: 'star', bg: '#F59E0B' },
  { name: 'heart', bg: '#F43F5E' },
  { name: 'bookmark', bg: '#2BBAA0' },
];

function getIconForIndex(index: number) {
  return COLLECTION_ICONS[index % COLLECTION_ICONS.length];
}

interface CollectionCardProps {
  name: string;
  count: number;
  index?: number;
  collectionStyle?: CollectionStyle;
  onPress?: () => void;
}

export function CollectionCard({ name, count, index = 0, collectionStyle = 'large', onPress }: CollectionCardProps) {
  const colors = useAppColors();
  const appFont = useAppFont();
  const { width: screenWidth } = useWindowDimensions();
  const cardSize = (screenWidth - 20 * 2 - 12) / 2; // 2 columns, 20px padding, 12px gap
  const iconInfo = getIconForIndex(index);

  const styles = useMemo(() => StyleSheet.create({
    // ── Large ──
    cardLarge: {
      width: cardSize,
      height: cardSize,
      backgroundColor: colors.surface,
      borderRadius: 20,
      padding: 16,
      justifyContent: 'space-between',
    },
    iconContainer: {
      width: 48,
      height: 48,
      borderRadius: 14,
      alignItems: 'center',
      justifyContent: 'center',
    },
    nameArea: {
      gap: 2,
    },
    nameLarge: {
      color: colors.textPrimary,
      fontSize: 16,
      ...(appFont.boldFamily
        ? { fontFamily: appFont.boldFamily, fontWeight: 'normal' as const }
        : { fontWeight: '600' as const }),
    },
    countLarge: {
      color: colors.textTertiary,
      fontSize: 13,
      ...(appFont.regularFamily
        ? { fontFamily: appFont.regularFamily }
        : {}),
    },

    // ── Small ──
    cardSmall: {
      width: cardSize,
      height: 80,
      backgroundColor: colors.surface,
      borderRadius: 14,
      padding: 12,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
    },
    smallIcon: {
      width: 36,
      height: 36,
      borderRadius: 10,
      alignItems: 'center',
      justifyContent: 'center',
    },
    smallBody: {
      flex: 1,
      justifyContent: 'center',
    },
    nameSmall: {
      color: colors.textPrimary,
      fontSize: 14,
      ...(appFont.regularFamily
        ? { fontFamily: appFont.regularFamily, fontWeight: 'normal' as const }
        : { fontWeight: '500' as const }),
    },
    countSmall: {
      color: colors.textTertiary,
      fontSize: 12,
      marginTop: 2,
    },

    // ── None (list row) ──
    cardNone: {
      backgroundColor: colors.surface,
      borderRadius: 14,
      paddingHorizontal: 14,
      paddingVertical: 12,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
    },
    noneIcon: {
      width: 40,
      height: 40,
      borderRadius: 12,
      alignItems: 'center',
      justifyContent: 'center',
    },
    nameNone: {
      flex: 1,
      color: colors.textPrimary,
      fontSize: 15,
      ...(appFont.regularFamily
        ? { fontFamily: appFont.regularFamily, fontWeight: 'normal' as const }
        : { fontWeight: '500' as const }),
    },

    // ── Shared ──
    countBadge: {
      backgroundColor: colors.surfaceElevated,
      borderRadius: 12,
      paddingHorizontal: 8,
      paddingVertical: 3,
      minWidth: 28,
      alignItems: 'center',
    },
    countText: {
      color: colors.textSecondary,
      fontSize: 13,
      fontWeight: '500',
    },
  }), [colors, appFont, cardSize]);

  if (collectionStyle === 'none') {
    return (
      <Pressable style={styles.cardNone} onPress={onPress}>
        <View style={[styles.noneIcon, { backgroundColor: iconInfo.bg + '20' }]}>
          <MaterialCommunityIcons name={iconInfo.name as any} size={22} color={iconInfo.bg} />
        </View>
        <Text style={styles.nameNone} numberOfLines={1}>{name}</Text>
        <View style={styles.countBadge}>
          <Text style={styles.countText}>{count}</Text>
        </View>
      </Pressable>
    );
  }

  if (collectionStyle === 'small') {
    return (
      <Pressable style={styles.cardSmall} onPress={onPress}>
        <View style={[styles.smallIcon, { backgroundColor: iconInfo.bg + '20' }]}>
          <MaterialCommunityIcons name={iconInfo.name as any} size={20} color={iconInfo.bg} />
        </View>
        <View style={styles.smallBody}>
          <Text style={styles.nameSmall} numberOfLines={1}>{name}</Text>
          <Text style={styles.countSmall}>{count} signet{count !== 1 ? 's' : ''}</Text>
        </View>
      </Pressable>
    );
  }

  // large (default) — square card like screenshot
  return (
    <Pressable style={styles.cardLarge} onPress={onPress}>
      <View style={[styles.iconContainer, { backgroundColor: iconInfo.bg + '25' }]}>
        <MaterialCommunityIcons name={iconInfo.name as any} size={28} color={iconInfo.bg} />
      </View>
      <View style={styles.nameArea}>
        <Text style={styles.nameLarge} numberOfLines={1}>{name}</Text>
        <Text style={styles.countLarge}>{count} signet{count !== 1 ? 's' : ''}</Text>
      </View>
    </Pressable>
  );
}

interface AddCollectionCardProps {
  collectionStyle?: CollectionStyle;
  onPress?: () => void;
}

export function AddCollectionCard({ collectionStyle = 'large', onPress }: AddCollectionCardProps) {
  const colors = useAppColors();
  const appFont = useAppFont();
  const { width: screenWidth } = useWindowDimensions();
  const cardSize = (screenWidth - 20 * 2 - 12) / 2;

  const styles = useMemo(() => StyleSheet.create({
    addCardLarge: {
      width: cardSize,
      height: cardSize,
      backgroundColor: colors.surfaceLight,
      borderRadius: 20,
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8,
    },
    addCardSmall: {
      width: cardSize,
      height: 80,
      backgroundColor: colors.surfaceLight,
      borderRadius: 14,
      alignItems: 'center',
      justifyContent: 'center',
      gap: 4,
    },
    addCardNone: {
      backgroundColor: colors.surfaceLight,
      borderRadius: 14,
      paddingHorizontal: 14,
      paddingVertical: 12,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8,
    },
    addIcon: {
      color: colors.textTertiary,
    },
    addLabel: {
      color: colors.textTertiary,
      fontSize: 14,
      ...(appFont.regularFamily
        ? { fontFamily: appFont.regularFamily }
        : {}),
    },
  }), [colors, appFont, cardSize]);

  if (collectionStyle === 'none') {
    return (
      <Pressable style={styles.addCardNone} onPress={onPress}>
        <MaterialCommunityIcons name="plus" size={20} color={colors.textTertiary} />
        <Text style={styles.addLabel}>Nouvelle collection</Text>
      </Pressable>
    );
  }

  if (collectionStyle === 'small') {
    return (
      <Pressable style={styles.addCardSmall} onPress={onPress}>
        <MaterialCommunityIcons name="plus" size={24} color={colors.textTertiary} />
        <Text style={styles.addLabel}>Nouvelle</Text>
      </Pressable>
    );
  }

  return (
    <Pressable style={styles.addCardLarge} onPress={onPress}>
      <MaterialCommunityIcons name="plus" size={32} color={colors.textTertiary} />
      <Text style={styles.addLabel}>+ Nouvelle collection</Text>
    </Pressable>
  );
}
