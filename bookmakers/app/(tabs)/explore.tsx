import { useState, useCallback, useMemo } from 'react';
import { StyleSheet, Text, View, ScrollView, Pressable } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter, type Href } from 'expo-router';

import { CollectionCard, AddCollectionCard } from '@/components/collection-card';
import { BookmarkListItem } from '@/components/bookmark-list-item';
import { BookmarkActions } from '@/components/bookmark-actions';
import { SearchBar } from '@/components/search-bar';
import { Fab } from '@/components/fab';
import { useBookmarks } from '@/store/useBookmarks';
import { useCollections } from '@/store/useCollections';
import { useAppColors, useAppFont, useCollectionStyle } from '@/store/ThemeContext';
import type { Bookmark } from '@/types/bookmark';

export default function CollectionsScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const colors = useAppColors();
  const appFont = useAppFont();
  const { collectionStyle } = useCollectionStyle();
  const { bookmarks, deleteBookmark, togglePin, searchBookmarks, updateBookmark } =
    useBookmarks();
  const { collections } = useCollections();

  const [selectedFilter, setSelectedFilter] = useState('Accueil');
  const [selectedBookmark, setSelectedBookmark] = useState<Bookmark | null>(null);
  const [actionsVisible, setActionsVisible] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [searchResults, setSearchResults] = useState<Bookmark[] | null>(null);

  const styles = useMemo(() => StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 20,
      paddingTop: 8,
      paddingBottom: 4,
    },
    headerTitle: {
      color: colors.textPrimary,
      fontSize: 24,
      ...(appFont.boldFamily
        ? { fontFamily: appFont.boldFamily, fontWeight: 'normal' as const }
        : { fontWeight: '600' as const }),
    },
    headerRight: {
      flexDirection: 'row',
      gap: 4,
    },
    headerIcon: {
      width: 40,
      height: 40,
      alignItems: 'center',
      justifyContent: 'center',
    },
    segmentedScroll: {
      paddingHorizontal: 20,
      paddingTop: 2,
      paddingBottom: 6,
      alignItems: 'flex-start',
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
      gap: 5,
      paddingHorizontal: 12,
      paddingVertical: 6,
    },
    segmentBorder: {
      borderRightWidth: 1,
      borderColor: '#49454F',
    },
    segmentFirst: {
      borderTopLeftRadius: 20,
      borderBottomLeftRadius: 20,
    },
    segmentLast: {
      borderTopRightRadius: 20,
      borderBottomRightRadius: 20,
    },
    segmentActive: {
      backgroundColor: 'rgba(43, 186, 160, 0.16)',
    },
    segmentText: {
      fontSize: 12,
      fontWeight: '500',
      color: colors.textSecondary,
      letterSpacing: 0.1,
    },
    segmentTextActive: {
      color: colors.accent,
    },
    scrollView: {
      flex: 1,
    },
    collectionsGrid: {
      ...(collectionStyle === 'none'
        ? {
            flexDirection: 'column' as const,
            paddingHorizontal: 20,
            paddingTop: 4,
            gap: 8,
          }
        : {
            flexDirection: 'row' as const,
            flexWrap: 'wrap' as const,
            paddingHorizontal: 20,
            paddingTop: 4,
            gap: collectionStyle === 'small' ? 10 : 12,
          }),
    },
    bookmarksList: {
      paddingHorizontal: 20,
    },
    emptyText: {
      color: colors.textTertiary,
      textAlign: 'center',
      marginTop: 40,
      fontSize: 15,
    },
  }), [colors, appFont, collectionStyle]);

  const filterChips = ['Accueil', ...collections.map((c) => c.name)];

  const selectedCollection =
    selectedFilter === 'Accueil'
      ? null
      : collections.find((c) => c.name === selectedFilter);

  const filteredBookmarks = selectedCollection
    ? bookmarks.filter((b) => b.collectionId === selectedCollection.id)
    : [];

  const displayBookmarks = searchResults ?? filteredBookmarks;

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

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Collections</Text>
        <View style={styles.headerRight}>
          <Pressable
            style={styles.headerIcon}
            onPress={() => setShowSearch((v) => !v)}
          >
            <MaterialCommunityIcons name="magnify" size={24} color={colors.textPrimary} />
          </Pressable>
          <Pressable style={styles.headerIcon}>
            <MaterialCommunityIcons name="dots-vertical" size={24} color={colors.textPrimary} />
          </Pressable>
        </View>
      </View>

      {showSearch && <SearchBar onSearch={handleSearch} />}

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {!searchResults && (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.segmentedScroll}
          >
            <View style={styles.segmentedContainer}>
              {filterChips.map((chip, i) => {
                const isActive = chip === selectedFilter;
                const isFirst = i === 0;
                const isLast = i === filterChips.length - 1;
                return (
                  <Pressable
                    key={chip}
                    style={[
                      styles.segment,
                      isActive && styles.segmentActive,
                      !isLast && styles.segmentBorder,
                      isFirst && styles.segmentFirst,
                      isLast && styles.segmentLast,
                    ]}
                    onPress={() => setSelectedFilter(chip)}
                  >
                    {isActive && (
                      <MaterialCommunityIcons name="check" size={16} color={colors.accent} />
                    )}
                    <Text style={[styles.segmentText, isActive && styles.segmentTextActive]}>
                      {chip}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </ScrollView>
        )}

        {searchResults ? (
          <View style={styles.bookmarksList}>
            {displayBookmarks.length === 0 ? (
              <Text style={styles.emptyText}>Aucun résultat</Text>
            ) : (
              displayBookmarks.map((bookmark) => (
                <BookmarkListItem
                  key={bookmark.id}
                  bookmark={bookmark}
                  onPress={() => openActions(bookmark)}
                  onLongPress={() => openActions(bookmark)}
                />
              ))
            )}
          </View>
        ) : selectedFilter === 'Accueil' ? (
          <View style={styles.collectionsGrid}>
            {collections.map((col, i) => (
              <CollectionCard
                key={col.id}
                name={col.name}
                count={col.bookmarkIds.length}
                index={i}
                collectionStyle={collectionStyle}
                onPress={() => router.push(`/collection/${col.id}` as Href)}
              />
            ))}
            <AddCollectionCard
              collectionStyle={collectionStyle}
              onPress={() => router.push('/add-bookmark' as Href)}
            />
          </View>
        ) : (
          <View style={styles.bookmarksList}>
            {filteredBookmarks.map((bookmark) => (
              <BookmarkListItem
                key={bookmark.id}
                bookmark={bookmark}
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
