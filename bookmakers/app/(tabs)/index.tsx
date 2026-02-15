import { useState, useCallback, useMemo, useEffect, useRef } from 'react';
import { StyleSheet, Text, View, ScrollView, Pressable, Animated, AppState } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter, type Href } from 'expo-router';
import * as Clipboard from 'expo-clipboard';

import { useAppColors, useAppFont } from '@/store/ThemeContext';
import { EmptyState } from '@/components/empty-state';
import { Fab } from '@/components/fab';
import { BookmarkActions } from '@/components/bookmark-actions';
import { BookmarkListItem, type ViewMode } from '@/components/bookmark-list-item';
import { SearchBar } from '@/components/search-bar';
import { useBookmarks } from '@/store/useBookmarks';
import type { Bookmark } from '@/types/bookmark';

type SortMode = 'date' | 'name';

const VIEW_MODES: { mode: ViewMode; icon: string; label: string }[] = [
  { mode: 'card', icon: 'view-dashboard-outline', label: 'Carte' },
  { mode: 'grid', icon: 'view-grid-outline', label: 'Vignettes' },
  { mode: 'list', icon: 'format-list-bulleted', label: 'Liste' },
];

function extractUrl(text: string): string | null {
  const match = text.match(/https?:\/\/[^\s]+/);
  return match ? match[0] : null;
}

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const colors = useAppColors();
  const appFont = useAppFont();
  const { bookmarks, deleteBookmark, togglePin, searchBookmarks, updateBookmark } =
    useBookmarks();

  const [selectedBookmark, setSelectedBookmark] = useState<Bookmark | null>(null);
  const [actionsVisible, setActionsVisible] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [searchResults, setSearchResults] = useState<Bookmark[] | null>(null);
  const [sortMode, setSortMode] = useState<SortMode>('date');
  const [viewMode, setViewMode] = useState<ViewMode>('card');
  const [clipboardUrl, setClipboardUrl] = useState<string | null>(null);
  const lastCheckedUrl = useRef<string | null>(null);
  const bannerAnim = useRef(new Animated.Value(0)).current;

  // Check clipboard on mount and when app comes to foreground
  useEffect(() => {
    const checkClipboard = async () => {
      try {
        const hasString = await Clipboard.hasStringAsync();
        if (!hasString) return;
        const text = await Clipboard.getStringAsync();
        const url = extractUrl(text);
        if (url && url !== lastCheckedUrl.current) {
          // Don't suggest URLs already bookmarked
          const alreadyExists = bookmarks.some((b) => b.url === url);
          if (!alreadyExists) {
            setClipboardUrl(url);
            Animated.spring(bannerAnim, {
              toValue: 1,
              useNativeDriver: true,
              tension: 60,
              friction: 9,
            }).start();
          }
        }
      } catch {
        // clipboard access denied, ignore
      }
    };

    checkClipboard();

    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') checkClipboard();
    });
    return () => sub.remove();
  }, [bookmarks]);

  const dismissClipboard = () => {
    lastCheckedUrl.current = clipboardUrl;
    Animated.timing(bannerAnim, {
      toValue: 0,
      duration: 200,
      useNativeDriver: true,
    }).start(() => setClipboardUrl(null));
  };

  const handleClipboardAdd = () => {
    if (!clipboardUrl) return;
    lastCheckedUrl.current = clipboardUrl;
    const url = clipboardUrl;
    setClipboardUrl(null);
    bannerAnim.setValue(0);
    router.push(`/share?url=${encodeURIComponent(url)}` as Href);
  };

  const uncategorizedBookmarks = bookmarks.filter((b) => !b.collectionId);

  const sortedBookmarks = useMemo(() => {
    const source = searchResults ?? uncategorizedBookmarks;
    const sorted = [...source];
    if (sortMode === 'date') {
      sorted.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    } else {
      sorted.sort((a, b) => a.title.localeCompare(b.title, 'fr', { sensitivity: 'base' }));
    }
    // Pinned bookmarks always stay on top
    sorted.sort((a, b) => (b.isPinned ? 1 : 0) - (a.isPinned ? 1 : 0));
    return sorted;
  }, [searchResults, uncategorizedBookmarks, sortMode]);

  const displayBookmarks = sortedBookmarks;

  const openActions = (bookmark: Bookmark) => {
    setSelectedBookmark(bookmark);
    setActionsVisible(true);
  };

  const handleSearch = useCallback(
    async (query: string) => {
      if (!query.trim()) {
        setSearchResults(null);
        return;
      }
      const results = await searchBookmarks(query);
      setSearchResults(results);
    },
    [searchBookmarks]
  );

  const styles = useMemo(() => StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 16,
      paddingVertical: 12,
    },
    headerActions: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
    },
    viewToggle: {
      flexDirection: 'row',
      backgroundColor: colors.surface,
      borderRadius: 10,
      padding: 2,
    },
    viewBtn: {
      width: 32,
      height: 32,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: 8,
    },
    viewBtnActive: {
      backgroundColor: colors.surfaceLight,
    },
    headerIcon: {
      width: 40,
      height: 40,
      alignItems: 'center',
      justifyContent: 'center',
    },
    headerTitle: {
      color: colors.textPrimary,
      fontSize: 20,
      ...(appFont.boldFamily
        ? { fontFamily: appFont.boldFamily, fontWeight: 'normal' as const }
        : { fontWeight: '600' as const }),
    },
    scrollView: {
      flex: 1,
    },
    sectionHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 20,
      paddingTop: 20,
      paddingBottom: 12,
    },
    sectionTitle: {
      color: colors.textSecondary,
      fontSize: 15,
      fontWeight: '500',
    },
    segmentedContainer: {
      flexDirection: 'row',
      borderRadius: 20,
      borderWidth: 1,
      borderColor: '#49454F',
      overflow: 'hidden',
    },
    segment: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 6,
      paddingHorizontal: 14,
      paddingVertical: 8,
      borderColor: '#49454F',
    },
    segmentLeft: {
      borderRightWidth: 1,
    },
    segmentRight: {},
    segmentActive: {
      backgroundColor: 'rgba(43, 186, 160, 0.16)',
    },
    segmentText: {
      fontSize: 13,
      fontWeight: '500',
      color: colors.textSecondary,
      letterSpacing: 0.1,
    },
    segmentTextActive: {
      color: colors.accent,
    },
    bookmarksList: {
      paddingHorizontal: 20,
    },
    gridContainer: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      paddingHorizontal: 16,
      gap: 10,
    },
    gridColumn: {
      width: '48%',
    },
    // MD3 clipboard banner
    clipboardBanner: {
      marginHorizontal: 16,
      marginTop: 4,
      marginBottom: 4,
      backgroundColor: colors.surface,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: '#49454F',
      padding: 14,
      gap: 12,
    },
    clipboardContent: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
    },
    clipboardTextArea: {
      flex: 1,
    },
    clipboardTitle: {
      color: colors.textPrimary,
      fontSize: 14,
      fontWeight: '500',
      letterSpacing: 0.1,
    },
    clipboardUrl: {
      color: colors.textTertiary,
      fontSize: 12,
      marginTop: 2,
      letterSpacing: 0.4,
    },
    clipboardActions: {
      flexDirection: 'row',
      justifyContent: 'flex-end',
      gap: 8,
    },
    clipboardDismiss: {
      paddingHorizontal: 16,
      paddingVertical: 8,
      borderRadius: 20,
    },
    clipboardDismissText: {
      color: colors.textSecondary,
      fontSize: 13,
      fontWeight: '500',
      letterSpacing: 0.1,
    },
    clipboardAdd: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      paddingHorizontal: 16,
      paddingVertical: 8,
      borderRadius: 20,
      backgroundColor: colors.accent,
    },
    clipboardAddText: {
      color: '#FFFFFF',
      fontSize: 13,
      fontWeight: '500',
      letterSpacing: 0.1,
    },
  }), [colors, appFont]);

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Bookmarker</Text>
        <View style={styles.headerActions}>
          <View style={styles.viewToggle}>
            {VIEW_MODES.map(({ mode, icon }) => (
              <Pressable
                key={mode}
                style={[styles.viewBtn, viewMode === mode && styles.viewBtnActive]}
                onPress={() => setViewMode(mode)}
              >
                <MaterialCommunityIcons
                  name={icon as any}
                  size={18}
                  color={viewMode === mode ? colors.accent : colors.textTertiary}
                />
              </Pressable>
            ))}
          </View>
          <Pressable
            style={styles.headerIcon}
            onPress={() => setShowSearch((v) => !v)}
          >
            <MaterialCommunityIcons name="magnify" size={24} color={colors.textPrimary} />
          </Pressable>
        </View>
      </View>

      {showSearch && <SearchBar onSearch={handleSearch} />}

      {clipboardUrl && (
        <Animated.View
          style={[
            styles.clipboardBanner,
            {
              opacity: bannerAnim,
              transform: [{
                translateY: bannerAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: [-20, 0],
                }),
              }],
            },
          ]}
        >
          <View style={styles.clipboardContent}>
            <MaterialCommunityIcons name="link-variant" size={20} color={colors.accent} />
            <View style={styles.clipboardTextArea}>
              <Text style={styles.clipboardTitle}>URL détectée dans le presse-papiers</Text>
              <Text style={styles.clipboardUrl} numberOfLines={1}>{clipboardUrl}</Text>
            </View>
          </View>
          <View style={styles.clipboardActions}>
            <Pressable
              style={styles.clipboardDismiss}
              onPress={dismissClipboard}
              android_ripple={{ color: 'rgba(255,255,255,0.08)' }}
            >
              <Text style={styles.clipboardDismissText}>Ignorer</Text>
            </Pressable>
            <Pressable
              style={styles.clipboardAdd}
              onPress={handleClipboardAdd}
              android_ripple={{ color: 'rgba(255,255,255,0.12)' }}
            >
              <MaterialCommunityIcons name="plus" size={18} color="#FFFFFF" />
              <Text style={styles.clipboardAddText}>Ajouter</Text>
            </Pressable>
          </View>
        </Animated.View>
      )}

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>
            {searchResults ? 'Résultats de recherche' : 'Favoris non classés'}
          </Text>
          <View style={styles.segmentedContainer}>
            <Pressable
              style={[
                styles.segment,
                styles.segmentLeft,
                sortMode === 'date' && styles.segmentActive,
              ]}
              onPress={() => setSortMode('date')}
            >
              {sortMode === 'date' && (
                <MaterialCommunityIcons name="check" size={16} color={colors.accent} />
              )}
              <Text style={[styles.segmentText, sortMode === 'date' && styles.segmentTextActive]}>
                Date
              </Text>
            </Pressable>
            <Pressable
              style={[
                styles.segment,
                styles.segmentRight,
                sortMode === 'name' && styles.segmentActive,
              ]}
              onPress={() => setSortMode('name')}
            >
              {sortMode === 'name' && (
                <MaterialCommunityIcons name="check" size={16} color={colors.accent} />
              )}
              <Text style={[styles.segmentText, sortMode === 'name' && styles.segmentTextActive]}>
                Nom
              </Text>
            </Pressable>
          </View>
        </View>

        {displayBookmarks.length === 0 ? (
          <EmptyState
            title={searchResults ? 'Aucun résultat' : 'Aucun favori non classé'}
            description={
              searchResults
                ? 'Essayez avec d\'autres mots-clés.'
                : 'Les favoris qui ne sont dans aucune collection s\'afficheront ici. Touchez l\'icône + ci-dessus pour en créer un.'
            }
          />
        ) : viewMode === 'grid' ? (
          <View style={styles.gridContainer}>
            {displayBookmarks.map((bookmark) => (
              <View key={bookmark.id} style={styles.gridColumn}>
                <BookmarkListItem
                  bookmark={bookmark}
                  viewMode="grid"
                  onPress={() => openActions(bookmark)}
                  onLongPress={() => openActions(bookmark)}
                />
              </View>
            ))}
          </View>
        ) : (
          <View style={styles.bookmarksList}>
            {displayBookmarks.map((bookmark) => (
              <BookmarkListItem
                key={bookmark.id}
                bookmark={bookmark}
                viewMode={viewMode}
                onPress={() => openActions(bookmark)}
                onLongPress={() => openActions(bookmark)}
              />
            ))}
          </View>
        )}

        <View style={{ height: 100 }} />
      </ScrollView>

      <Fab onPress={() => router.push('/add-bookmark' as Href)} />

      <BookmarkActions
        bookmark={selectedBookmark}
        visible={actionsVisible}
        onClose={() => setActionsVisible(false)}
        onDelete={async (id) => {
          await deleteBookmark(id);
        }}
        onTogglePin={async (id) => {
          await togglePin(id);
        }}
        onEdit={(id) => {
          router.push(`/edit-bookmark?id=${id}` as Href);
        }}
        onUpdate={async (id, updates) => {
          await updateBookmark(id, updates);
        }}
      />

    </View>
  );
}
