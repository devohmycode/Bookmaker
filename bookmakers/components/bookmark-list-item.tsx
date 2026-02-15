import { useMemo } from 'react';
import { StyleSheet, Text, View, Pressable, Platform } from 'react-native';
import { BlurView } from 'expo-blur';
import { MaterialCommunityIcons } from '@expo/vector-icons';

import { useAppColors, useAppFont } from '@/store/ThemeContext';
import { useBookmarkDisplay } from '@/store/BookmarkDisplayContext';
import { BookmarkCard } from '@/components/bookmark-card';
import type { Bookmark } from '@/types/bookmark';

export type ViewMode = 'card' | 'list' | 'grid';

interface BookmarkListItemProps {
  bookmark: Bookmark;
  viewMode?: ViewMode;
  onPress?: () => void;
  onLongPress?: () => void;
}

function getDomain(url: string): string {
  try {
    return new URL(url).hostname.replace('www.', '');
  } catch {
    return url;
  }
}

function getSourceIcon(source: string): any {
  switch (source) {
    case 'github': return 'github';
    case 'twitter': return 'twitter';
    case 'youtube': return 'youtube';
    case 'reddit': return 'reddit';
    case 'stackoverflow': return 'stack-overflow';
    case 'linkedin': return 'linkedin';
    default: return 'web';
  }
}

function formatDate(dateStr: string): string {
  const d = new Date(dateStr);
  return d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function BookmarkListItem({ bookmark, viewMode = 'card', onPress, onLongPress }: BookmarkListItemProps) {
  const colors = useAppColors();
  const appFont = useAppFont();
  const { settings: ds } = useBookmarkDisplay();

  const visibleTags = ds.showTags ? bookmark.tags.slice(0, ds.maxTags) : [];
  const extraTagCount = ds.showTags && bookmark.tags.length > ds.maxTags
    ? bookmark.tags.length - ds.maxTags
    : 0;
  const sourceColor = bookmark.color || colors.sourceBlue;

  const styles = useMemo(() => StyleSheet.create({
    // ── Card mode (default) ──
    container: {
      borderRadius: 16,
      overflow: 'hidden',
      marginBottom: 12,
      borderWidth: 1,
      borderColor: 'rgba(255,255,255,0.08)',
    },
    containerBlur: {
      ...StyleSheet.absoluteFillObject,
    },
    containerFallback: {
      ...StyleSheet.absoluteFillObject,
      backgroundColor: colors.surface + 'CC',
    },
    cardPreview: {
      padding: 12,
      paddingBottom: 0,
    },
    meta: {
      padding: 14,
    },
    sourceRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      marginBottom: 6,
    },
    source: {
      color: colors.sourceBlue,
      fontSize: 13,
      fontWeight: '600',
    },
    pinIcon: {
      marginLeft: 'auto',
    },
    title: {
      color: colors.textPrimary,
      fontSize: 16,
      ...(appFont.boldFamily
        ? { fontFamily: appFont.boldFamily, fontWeight: 'normal' as const }
        : { fontWeight: '600' as const }),
      lineHeight: 22,
      marginBottom: 4,
    },
    description: {
      color: colors.textSecondary,
      fontSize: 13,
      lineHeight: 18,
      marginBottom: 10,
      ...(appFont.regularFamily ? { fontFamily: appFont.regularFamily } : {}),
    },
    tags: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 8,
    },
    tag: {
      backgroundColor: colors.tagBg,
      borderWidth: 1,
      borderColor: colors.tagBorder,
      borderRadius: 6,
      paddingHorizontal: 10,
      paddingVertical: 4,
    },
    tagText: {
      color: colors.textSecondary,
      fontSize: 13,
    },
    noteBox: {
      backgroundColor: colors.surfaceLight,
      borderRadius: 8,
      padding: 10,
      marginTop: 8,
    },
    noteText: {
      color: colors.textSecondary,
      fontSize: 12,
      lineHeight: 17,
      ...(appFont.regularFamily ? { fontFamily: appFont.regularFamily } : {}),
    },
    dateRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      marginTop: 8,
    },
    dateText: {
      color: colors.textTertiary,
      fontSize: 11,
    },
    readingRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      marginTop: 8,
    },
    readingText: {
      color: colors.textTertiary,
      fontSize: 11,
    },
    dotSep: {
      color: colors.textTertiary,
      fontSize: 11,
      marginHorizontal: 4,
    },

    // ── List mode ──
    listRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      borderRadius: 10,
      paddingHorizontal: 14,
      paddingVertical: 12,
      marginBottom: 6,
      overflow: 'hidden',
      borderWidth: 1,
      borderColor: 'rgba(255,255,255,0.08)',
    },
    listBlur: {
      ...StyleSheet.absoluteFillObject,
    },
    listFallback: {
      ...StyleSheet.absoluteFillObject,
      backgroundColor: colors.surface + 'CC',
    },
    listTitle: {
      flex: 1,
      color: colors.textPrimary,
      fontSize: 15,
      ...(appFont.regularFamily
        ? { fontFamily: appFont.regularFamily, fontWeight: 'normal' as const }
        : { fontWeight: '500' as const }),
    },
    listDomain: {
      color: colors.textTertiary,
      fontSize: 12,
      maxWidth: 120,
    },

    // ── Grid mode ──
    gridTile: {
      borderRadius: 12,
      overflow: 'hidden',
      borderWidth: 1,
      borderColor: 'rgba(255,255,255,0.08)',
    },
    gridBlur: {
      ...StyleSheet.absoluteFillObject,
    },
    gridFallback: {
      ...StyleSheet.absoluteFillObject,
      backgroundColor: colors.surface + 'CC',
    },
    gridMeta: {
      padding: 10,
      gap: 6,
    },
    gridTitle: {
      color: colors.textPrimary,
      fontSize: 13,
      ...(appFont.boldFamily
        ? { fontFamily: appFont.boldFamily, fontWeight: 'normal' as const }
        : { fontWeight: '600' as const }),
      lineHeight: 17,
    },
    gridBottom: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
    },
    gridDomain: {
      flex: 1,
      color: colors.textTertiary,
      fontSize: 11,
    },
  }), [colors, appFont]);

  if (viewMode === 'list') {
    return (
      <Pressable style={styles.listRow} onPress={onPress} onLongPress={onLongPress}>
        {Platform.OS === 'ios' ? (
          <BlurView intensity={40} tint="dark" style={styles.listBlur} />
        ) : (
          <View style={styles.listFallback} />
        )}
        <MaterialCommunityIcons
          name={getSourceIcon(bookmark.source)}
          size={18}
          color={colors.textTertiary}
        />
        {ds.showPinIcon && bookmark.isPinned && (
          <MaterialCommunityIcons name="pin" size={14} color={colors.accent} />
        )}
        <Text style={styles.listTitle} numberOfLines={1}>{bookmark.title}</Text>
        {ds.showReadingTime && bookmark.readingTime ? (
          <Text style={styles.listDomain} numberOfLines={1}>{bookmark.readingTime} min</Text>
        ) : (
          <Text style={styles.listDomain} numberOfLines={1}>{getDomain(bookmark.url)}</Text>
        )}
      </Pressable>
    );
  }

  if (viewMode === 'grid') {
    return (
      <Pressable style={styles.gridTile} onPress={onPress} onLongPress={onLongPress}>
        {Platform.OS === 'ios' ? (
          <BlurView intensity={40} tint="dark" style={styles.gridBlur} />
        ) : (
          <View style={styles.gridFallback} />
        )}
        <BookmarkCard bookmark={bookmark} compact />
        <View style={styles.gridMeta}>
          {ds.showTitle && (
            <Text style={styles.gridTitle} numberOfLines={ds.titleMaxLines}>{bookmark.title}</Text>
          )}
          <View style={styles.gridBottom}>
            {ds.showSiteName && (
              <>
                <MaterialCommunityIcons
                  name={getSourceIcon(bookmark.source)}
                  size={12}
                  color={colors.textTertiary}
                />
                <Text style={styles.gridDomain} numberOfLines={1}>{getDomain(bookmark.url)}</Text>
              </>
            )}
            {ds.showPinIcon && bookmark.isPinned && (
              <MaterialCommunityIcons name="pin" size={12} color={colors.accent} />
            )}
          </View>
          {ds.showReadingTime && bookmark.readingTime && (
            <View style={styles.gridBottom}>
              <MaterialCommunityIcons name="book-open-outline" size={10} color={colors.textTertiary} />
              <Text style={styles.gridDomain}>{bookmark.readingTime} min</Text>
            </View>
          )}
        </View>
      </Pressable>
    );
  }

  // Default: card mode
  return (
    <Pressable style={styles.container} onPress={onPress} onLongPress={onLongPress}>
      {Platform.OS === 'ios' ? (
        <BlurView intensity={40} tint="dark" style={styles.containerBlur} />
      ) : (
        <View style={styles.containerFallback} />
      )}
      {ds.showThumbnail && (
        <View style={styles.cardPreview}>
          <BookmarkCard bookmark={bookmark} compact limitHeight={ds.limitThumbnailHeight} />
        </View>
      )}

      <View style={styles.meta}>
        {ds.showSiteName && (
          <View style={styles.sourceRow}>
            <MaterialCommunityIcons
              name={getSourceIcon(bookmark.source)}
              size={14}
              color={sourceColor}
            />
            {ds.showTimeIcons && (
              <MaterialCommunityIcons name="bell-outline" size={14} color={sourceColor} />
            )}
            <Text style={[styles.source, { color: sourceColor }]}>{bookmark.sourceName}</Text>
            {ds.showPinIcon && bookmark.isPinned && (
              <View style={styles.pinIcon}>
                <MaterialCommunityIcons name="pin" size={14} color={colors.accent} />
              </View>
            )}
          </View>
        )}

        {ds.showTitle && (
          <Text style={styles.title} numberOfLines={ds.titleMaxLines}>
            {bookmark.title}
          </Text>
        )}

        {ds.showSubtitle && bookmark.description ? (
          <Text style={styles.description} numberOfLines={ds.subtitleMaxLines}>
            {bookmark.description}
          </Text>
        ) : null}

        {visibleTags.length > 0 && (
          <View style={styles.tags}>
            {visibleTags.map((tag) => (
              <View key={tag} style={styles.tag}>
                <Text style={styles.tagText}>{tag}</Text>
              </View>
            ))}
            {extraTagCount > 0 && (
              <View style={styles.tag}>
                <Text style={styles.tagText}>+{extraTagCount}</Text>
              </View>
            )}
          </View>
        )}

        {ds.showNote && bookmark.note ? (
          <View style={styles.noteBox}>
            <Text style={styles.noteText} numberOfLines={ds.noteMaxLines}>
              {bookmark.note}
            </Text>
          </View>
        ) : null}

        {(ds.showCreatedAt || (ds.showReadingTime && bookmark.readingTime)) && (
          <View style={styles.readingRow}>
            {ds.showCreatedAt && (
              <>
                {ds.showTimeIcons && (
                  <MaterialCommunityIcons name="clock-outline" size={12} color={colors.textTertiary} />
                )}
                <Text style={styles.dateText}>{formatDate(bookmark.createdAt)}</Text>
              </>
            )}
            {ds.showReadingTime && bookmark.readingTime && (
              <>
                {ds.showCreatedAt && <Text style={styles.dotSep}>{'\u00B7'}</Text>}
                <MaterialCommunityIcons name="book-open-outline" size={12} color={colors.textTertiary} />
                <Text style={styles.readingText}>{bookmark.readingTime} min de lecture</Text>
              </>
            )}
          </View>
        )}
      </View>
    </Pressable>
  );
}
