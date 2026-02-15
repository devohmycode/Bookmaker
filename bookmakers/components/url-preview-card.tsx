import { useMemo } from 'react';
import { StyleSheet, Text, View, ActivityIndicator } from 'react-native';
import { Image } from 'expo-image';
import { MaterialCommunityIcons } from '@expo/vector-icons';

import { useAppColors } from '@/store/ThemeContext';
import type { UrlMetadata } from '@/lib/metadata';

interface UrlPreviewCardProps {
  metadata?: UrlMetadata | null;
  isLoading?: boolean;
  error?: boolean;
}

export function UrlPreviewCard({
  metadata,
  isLoading,
  error,
}: UrlPreviewCardProps) {
  const colors = useAppColors();

  const styles = useMemo(() => StyleSheet.create({
    card: {
      backgroundColor: colors.surface,
      borderRadius: 16,
      overflow: 'hidden',
    },
    skeleton: {
      padding: 40,
      alignItems: 'center',
      justifyContent: 'center',
      gap: 12,
    },
    loadingText: {
      color: colors.textTertiary,
      fontSize: 14,
    },
    errorContainer: {
      padding: 40,
      alignItems: 'center',
      justifyContent: 'center',
      gap: 12,
    },
    errorText: {
      color: colors.textTertiary,
      fontSize: 14,
    },
    image: {
      width: '100%',
      height: 160,
    },
    content: {
      padding: 16,
      gap: 8,
    },
    sourceRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
    },
    sourceName: {
      color: colors.sourceBlue,
      fontSize: 13,
      fontWeight: '600',
    },
    title: {
      color: colors.textPrimary,
      fontSize: 16,
      fontWeight: '600',
      lineHeight: 22,
    },
    description: {
      color: colors.textSecondary,
      fontSize: 13,
      lineHeight: 18,
    },
    statsRow: {
      flexDirection: 'row',
      gap: 16,
      marginTop: 4,
    },
    stat: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
    },
    statText: {
      color: colors.textTertiary,
      fontSize: 13,
    },
  }), [colors]);

  if (isLoading) {
    return (
      <View style={styles.card}>
        <View style={styles.skeleton}>
          <ActivityIndicator color={colors.accent} size="small" />
          <Text style={styles.loadingText}>Chargement de l'aperçu...</Text>
        </View>
      </View>
    );
  }

  if (error || !metadata) {
    return (
      <View style={styles.card}>
        <View style={styles.errorContainer}>
          <MaterialCommunityIcons
            name="link-variant-off"
            size={32}
            color={colors.textTertiary}
          />
          <Text style={styles.errorText}>Impossible de charger l'aperçu</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.card}>
      {metadata.image && (
        <Image
          source={{ uri: metadata.image }}
          style={styles.image}
          contentFit="cover"
        />
      )}
      <View style={styles.content}>
        <View style={styles.sourceRow}>
          <MaterialCommunityIcons
            name={getSourceIcon(metadata.source)}
            size={16}
            color={colors.sourceBlue}
          />
          <Text style={styles.sourceName}>{metadata.sourceName}</Text>
        </View>
        <Text style={styles.title} numberOfLines={2}>
          {metadata.title}
        </Text>
        {metadata.description ? (
          <Text style={styles.description} numberOfLines={3}>
            {metadata.description}
          </Text>
        ) : null}
        {metadata.stats && (
          <View style={styles.statsRow}>
            {metadata.stats.stars && (
              <View style={styles.stat}>
                <MaterialCommunityIcons
                  name="star-outline"
                  size={14}
                  color={colors.textTertiary}
                />
                <Text style={styles.statText}>{metadata.stats.stars}</Text>
              </View>
            )}
            {metadata.stats.forks && (
              <View style={styles.stat}>
                <MaterialCommunityIcons
                  name="source-fork"
                  size={14}
                  color={colors.textTertiary}
                />
                <Text style={styles.statText}>{metadata.stats.forks}</Text>
              </View>
            )}
            {metadata.stats.issues !== undefined && (
              <View style={styles.stat}>
                <MaterialCommunityIcons
                  name="circle-outline"
                  size={14}
                  color={colors.textTertiary}
                />
                <Text style={styles.statText}>{metadata.stats.issues}</Text>
              </View>
            )}
          </View>
        )}
        {metadata.readingTime && (
          <View style={styles.stat}>
            <MaterialCommunityIcons
              name="book-open-outline"
              size={14}
              color={colors.textTertiary}
            />
            <Text style={styles.statText}>{metadata.readingTime} min de lecture</Text>
          </View>
        )}
      </View>
    </View>
  );
}

function getSourceIcon(source: string): any {
  switch (source) {
    case 'github':
      return 'github';
    case 'twitter':
      return 'twitter';
    case 'youtube':
      return 'youtube';
    case 'reddit':
      return 'reddit';
    case 'stackoverflow':
      return 'stack-overflow';
    case 'medium':
      return 'alpha-m-box-outline';
    case 'linkedin':
      return 'linkedin';
    default:
      return 'web';
  }
}
