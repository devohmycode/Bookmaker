import { useMemo, useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  Pressable,
  Alert,
  TextInput,
} from 'react-native';
import { useLocalSearchParams, useRouter, type Href } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';

import { BookmarkListItem } from '@/components/bookmark-list-item';
import { BookmarkActions } from '@/components/bookmark-actions';
import { EmptyState } from '@/components/empty-state';
import { Fab } from '@/components/fab';
import { useBookmarks } from '@/store/useBookmarks';
import { useCollections } from '@/store/useCollections';
import { useAppColors, useAppFont } from '@/store/ThemeContext';
import type { Bookmark } from '@/types/bookmark';

export default function CollectionDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { bookmarks, deleteBookmark, togglePin, updateBookmark } =
    useBookmarks();
  const { collections, updateCollection, deleteCollection } = useCollections();
  const colors = useAppColors();
  const appFont = useAppFont();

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
    headerBtn: {
      width: 40,
      height: 40,
      alignItems: 'center',
      justifyContent: 'center',
    },
    headerTitle: {
      flex: 1,
      color: colors.textPrimary,
      fontSize: 20,
      ...(appFont.boldFamily
        ? { fontFamily: appFont.boldFamily, fontWeight: 'normal' as const }
        : { fontWeight: '600' as const }),
      textAlign: 'center',
    },
    headerRight: {
      flexDirection: 'row',
    },
    renameRow: {
      flex: 1,
      marginHorizontal: 8,
    },
    renameInput: {
      backgroundColor: colors.surface,
      borderRadius: 10,
      paddingHorizontal: 14,
      paddingVertical: 8,
      color: colors.textPrimary,
      fontSize: 16,
      textAlign: 'center',
    },
    countText: {
      color: colors.textTertiary,
      fontSize: 13,
      textAlign: 'center',
      marginBottom: 12,
    },
    scrollView: {
      flex: 1,
    },
    bookmarksList: {
      paddingHorizontal: 20,
    },
    errorText: {
      color: colors.textSecondary,
      textAlign: 'center',
      marginTop: 40,
      fontSize: 16,
    },
  }), [colors, appFont]);

  const collection = collections.find((c) => c.id === id);
  const collectionBookmarks = bookmarks.filter((b) => b.collectionId === id);

  const [selectedBookmark, setSelectedBookmark] = useState<Bookmark | null>(
    null
  );
  const [actionsVisible, setActionsVisible] = useState(false);
  const [isRenaming, setIsRenaming] = useState(false);
  const [renameValue, setRenameValue] = useState('');

  const openActions = (bookmark: Bookmark) => {
    setSelectedBookmark(bookmark);
    setActionsVisible(true);
  };

  const handleRename = () => {
    if (!collection) return;
    setRenameValue(collection.name);
    setIsRenaming(true);
  };

  const handleRenameSubmit = async () => {
    if (!id || !renameValue.trim()) return;
    await updateCollection(id, renameValue.trim());
    setIsRenaming(false);
  };

  const handleDelete = () => {
    Alert.alert(
      'Supprimer la collection',
      'Les favoris seront déplacés vers "non classés". Continuer ?',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Supprimer',
          style: 'destructive',
          onPress: async () => {
            if (!id) return;
            await deleteCollection(id);
            router.back();
          },
        },
      ]
    );
  };

  if (!collection) {
    return (
      <View style={[styles.container, { paddingTop: insets.top }]}>
        <Text style={styles.errorText}>Collection introuvable</Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.headerBtn}>
          <MaterialCommunityIcons
            name="arrow-left"
            size={24}
            color={colors.textPrimary}
          />
        </Pressable>
        {isRenaming ? (
          <View style={styles.renameRow}>
            <TextInput
              style={styles.renameInput}
              value={renameValue}
              onChangeText={setRenameValue}
              autoFocus
              returnKeyType="done"
              onSubmitEditing={handleRenameSubmit}
              onBlur={() => setIsRenaming(false)}
            />
          </View>
        ) : (
          <Text style={styles.headerTitle}>{collection.name}</Text>
        )}
        <View style={styles.headerRight}>
          <Pressable onPress={handleRename} style={styles.headerBtn}>
            <MaterialCommunityIcons
              name="pencil-outline"
              size={20}
              color={colors.textSecondary}
            />
          </Pressable>
          <Pressable onPress={handleDelete} style={styles.headerBtn}>
            <MaterialCommunityIcons
              name="trash-can-outline"
              size={20}
              color={colors.danger}
            />
          </Pressable>
        </View>
      </View>

      <Text style={styles.countText}>
        {collectionBookmarks.length} favori
        {collectionBookmarks.length !== 1 ? 's' : ''}
      </Text>

      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
      >
        {collectionBookmarks.length === 0 ? (
          <EmptyState
            title="Aucun favori"
            description="Ajoutez des favoris à cette collection en les partageant depuis d'autres applications."
          />
        ) : (
          <View style={styles.bookmarksList}>
            {collectionBookmarks.map((bookmark) => (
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
        onDelete={async (bmId) => {
          await deleteBookmark(bmId);
        }}
        onTogglePin={async (bmId) => {
          await togglePin(bmId);
        }}
        onEdit={(bmId) => {
          router.push(`/edit-bookmark?id=${bmId}` as Href);
        }}
        onUpdate={async (bmId, updates) => {
          await updateBookmark(bmId, updates);
        }}
      />
    </View>
  );
}
