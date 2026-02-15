import { StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { MaterialCommunityIcons, Octicons } from '@expo/vector-icons';

import type { Bookmark } from '@/types/bookmark';

interface BookmarkCardProps {
  bookmark: Bookmark;
  compact?: boolean;
  limitHeight?: boolean;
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
    case 'linkedin':
      return 'linkedin';
    default:
      return 'web';
  }
}

export function BookmarkCard({ bookmark, compact = false, limitHeight = true }: BookmarkCardProps) {
  const isGithub = bookmark.source === 'github';

  const displayTitle = isGithub
    ? bookmark.url.replace('https://github.com/', '').replace('http://github.com/', '')
    : bookmark.title;

  const [owner, repo] = isGithub ? displayTitle.split('/') : ['', ''];

  return (
    <View style={[styles.card, compact && styles.cardCompact]}>
      <View style={styles.cardContent}>
        <View style={styles.topRow}>
          <View style={styles.titleArea}>
            {isGithub ? (
              <Text
                style={[styles.title, compact && styles.titleCompact]}
                numberOfLines={2}
              >
                <Text style={styles.titleLight}>{owner}/</Text>
                <Text style={styles.titleBold}>{repo}</Text>
              </Text>
            ) : (
              <Text
                style={[styles.title, styles.titleBold, compact && styles.titleCompact]}
                numberOfLines={2}
              >
                {bookmark.title}
              </Text>
            )}
          </View>

          {/* Thumbnail: OG image, or GitHub mascot fallback, or source icon */}
          <View style={[styles.thumbnail, compact && styles.thumbnailCompact]}>
            {bookmark.image ? (
              <Image
                source={{ uri: bookmark.image }}
                style={styles.thumbnailImage}
                contentFit="cover"
              />
            ) : isGithub ? (
              <View style={styles.mascotBg}>
                <Text style={[styles.mascotEmoji, compact && styles.mascotEmojiCompact]}>
                  🐱
                </Text>
                <View style={styles.laptopIcon}>
                  <MaterialCommunityIcons
                    name="laptop"
                    size={compact ? 16 : 24}
                    color="#888"
                  />
                </View>
              </View>
            ) : (
              <View style={[styles.mascotBg, { backgroundColor: '#E5E7EB' }]}>
                <MaterialCommunityIcons
                  name={getSourceIcon(bookmark.source)}
                  size={compact ? 18 : 28}
                  color="#6B7280"
                />
              </View>
            )}
          </View>
        </View>

        <Text
          style={[styles.description, compact && styles.descriptionCompact]}
          numberOfLines={compact ? 2 : 3}
        >
          {bookmark.description}
        </Text>

        {bookmark.stats && (
          <View style={styles.statsRow}>
            {bookmark.stats.contributors !== undefined && (
              <View style={styles.stat}>
                <MaterialCommunityIcons
                  name="account-group-outline"
                  size={compact ? 10 : 14}
                  color="#6B7280"
                />
                <Text style={[styles.statNumber, compact && styles.statCompact]}>
                  {bookmark.stats.contributors}
                </Text>
                <Text style={[styles.statLabel, compact && styles.statLabelCompact]}>
                  Contributors
                </Text>
              </View>
            )}
            {bookmark.stats.issues !== undefined && (
              <View style={styles.stat}>
                <MaterialCommunityIcons
                  name="circle-outline"
                  size={compact ? 10 : 14}
                  color="#6B7280"
                />
                <Text style={[styles.statNumber, compact && styles.statCompact]}>
                  {bookmark.stats.issues}
                </Text>
                <Text style={[styles.statLabel, compact && styles.statLabelCompact]}>
                  Issues
                </Text>
              </View>
            )}
            {bookmark.stats.stars !== undefined && (
              <View style={styles.stat}>
                <MaterialCommunityIcons
                  name="star-outline"
                  size={compact ? 10 : 14}
                  color="#6B7280"
                />
                <Text style={[styles.statNumber, compact && styles.statCompact]}>
                  {bookmark.stats.stars}
                </Text>
                <Text style={[styles.statLabel, compact && styles.statLabelCompact]}>
                  Stars
                </Text>
              </View>
            )}
            {bookmark.stats.forks !== undefined && (
              <View style={styles.stat}>
                <MaterialCommunityIcons
                  name="source-fork"
                  size={compact ? 10 : 14}
                  color="#6B7280"
                />
                <Text style={[styles.statNumber, compact && styles.statCompact]}>
                  {bookmark.stats.forks}
                </Text>
                <Text style={[styles.statLabel, compact && styles.statLabelCompact]}>
                  Forks
                </Text>
              </View>
            )}
            {isGithub && (
              <View style={styles.sourceIcon}>
                <Octicons name="mark-github" size={compact ? 14 : 20} color="#9CA3AF" />
              </View>
            )}
          </View>
        )}

        {!bookmark.stats && !isGithub && (
          <View style={styles.sourceRow}>
            <MaterialCommunityIcons
              name={getSourceIcon(bookmark.source)}
              size={compact ? 10 : 14}
              color="#9CA3AF"
            />
            <Text style={[styles.statLabel, compact && styles.statLabelCompact]}>
              {bookmark.sourceName}
            </Text>
          </View>
        )}
      </View>

      <View style={styles.progressBar}>
        <View style={[styles.progressSegment, styles.progressBlue]} />
        <View style={[styles.progressSegment, styles.progressYellow]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    overflow: 'hidden',
  },
  cardCompact: {
    borderRadius: 10,
  },
  cardContent: {
    padding: 20,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  titleArea: {
    flex: 1,
    marginRight: 12,
  },
  title: {
    fontSize: 22,
    lineHeight: 28,
  },
  titleCompact: {
    fontSize: 12,
    lineHeight: 16,
  },
  titleLight: {
    color: '#374151',
    fontWeight: '400',
  },
  titleBold: {
    color: '#111827',
    fontWeight: '700',
  },
  thumbnail: {
    width: 72,
    height: 72,
    borderRadius: 12,
    overflow: 'hidden',
  },
  thumbnailCompact: {
    width: 40,
    height: 40,
  },
  thumbnailImage: {
    width: '100%',
    height: '100%',
  },
  mascotBg: {
    width: '100%',
    height: '100%',
    backgroundColor: '#B8D8E8',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  mascotEmoji: {
    fontSize: 28,
    marginTop: -4,
  },
  mascotEmojiCompact: {
    fontSize: 16,
    marginTop: -2,
  },
  laptopIcon: {
    position: 'absolute',
    bottom: 2,
  },
  description: {
    fontSize: 14,
    lineHeight: 20,
    color: '#6B7280',
    marginBottom: 16,
  },
  descriptionCompact: {
    fontSize: 9,
    lineHeight: 12,
    marginBottom: 8,
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  stat: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  statNumber: {
    fontSize: 13,
    fontWeight: '600',
    color: '#374151',
  },
  statCompact: {
    fontSize: 8,
  },
  statLabel: {
    fontSize: 11,
    color: '#9CA3AF',
  },
  statLabelCompact: {
    fontSize: 7,
  },
  sourceIcon: {
    marginLeft: 'auto',
  },
  sourceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  progressBar: {
    height: 4,
    flexDirection: 'row',
  },
  progressSegment: {
    flex: 1,
  },
  progressBlue: {
    backgroundColor: '#4A90D9',
    flex: 3,
  },
  progressYellow: {
    backgroundColor: '#F5C518',
    flex: 1,
  },
});
