import { useEffect, useMemo, useRef, useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  Pressable,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  Modal,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';

import { TagInput } from '@/components/tag-input';
import { ColorPicker } from '@/components/color-picker';
import { SaveBar } from '@/components/save-bar';
import { useBookmarks } from '@/store/useBookmarks';
import { useCollections } from '@/store/useCollections';
import { useAppColors } from '@/store/ThemeContext';

export default function EditBookmarkScreen() {
  const { id, focus } = useLocalSearchParams<{ id: string; focus?: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { bookmarks, updateBookmark } = useBookmarks();
  const { collections, addCollection } = useCollections();
  const colors = useAppColors();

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
      color: colors.textPrimary,
      fontSize: 18,
      fontWeight: '600',
    },
    scrollView: {
      flex: 1,
    },
    content: {
      padding: 20,
      gap: 20,
    },
    urlDisplay: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      backgroundColor: colors.surface,
      borderRadius: 10,
      paddingHorizontal: 14,
      paddingVertical: 10,
    },
    urlText: {
      flex: 1,
      color: colors.textTertiary,
      fontSize: 13,
    },
    section: {
      gap: 10,
    },
    sectionLabel: {
      color: colors.textTertiary,
      fontSize: 12,
      fontWeight: '600',
      letterSpacing: 1,
    },
    textInput: {
      backgroundColor: colors.surface,
      borderRadius: 12,
      paddingHorizontal: 16,
      paddingVertical: 12,
      color: colors.textPrimary,
      fontSize: 15,
    },
    textAreaInput: {
      minHeight: 80,
    },
    collectionChips: {
      gap: 8,
    },
    chip: {
      backgroundColor: colors.surface,
      borderRadius: 20,
      paddingHorizontal: 16,
      paddingVertical: 8,
    },
    chipActive: {
      backgroundColor: colors.accent,
    },
    chipText: {
      color: colors.textSecondary,
      fontSize: 14,
    },
    chipTextActive: {
      color: '#FFFFFF',
      fontWeight: '600',
    },
    chipAdd: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      borderRadius: 20,
      borderWidth: 1,
      borderColor: '#49454F',
      borderStyle: 'dashed',
      paddingHorizontal: 14,
      paddingVertical: 8,
    },
    chipAddText: {
      color: colors.accent,
      fontSize: 14,
      fontWeight: '500',
    },
    modalOverlay: {
      flex: 1,
      backgroundColor: 'rgba(0,0,0,0.7)',
      justifyContent: 'center',
      alignItems: 'center',
      padding: 20,
    },
    modalContent: {
      backgroundColor: colors.surface,
      borderRadius: 16,
      padding: 24,
      width: '100%',
      maxWidth: 340,
    },
    modalTitle: {
      color: colors.textPrimary,
      fontSize: 18,
      fontWeight: '600',
      marginBottom: 16,
    },
    modalInput: {
      backgroundColor: colors.surfaceLight,
      borderRadius: 10,
      paddingHorizontal: 14,
      paddingVertical: 12,
      color: colors.textPrimary,
      fontSize: 15,
      marginBottom: 20,
    },
    modalButtons: {
      flexDirection: 'row',
      justifyContent: 'flex-end',
      gap: 12,
    },
    modalBtnCancel: {
      paddingHorizontal: 16,
      paddingVertical: 10,
      borderRadius: 10,
    },
    modalBtnCancelText: {
      color: colors.textSecondary,
      fontSize: 15,
      fontWeight: '500',
    },
    modalBtnCreate: {
      backgroundColor: colors.accent,
      paddingHorizontal: 20,
      paddingVertical: 10,
      borderRadius: 10,
    },
    modalBtnDisabled: {
      opacity: 0.4,
    },
    modalBtnCreateText: {
      color: '#FFFFFF',
      fontSize: 15,
      fontWeight: '600',
    },
    errorText: {
      color: colors.textSecondary,
      textAlign: 'center',
      marginTop: 40,
      fontSize: 16,
    },
  }), [colors]);

  const bookmark = bookmarks.find((b) => b.id === id);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [note, setNote] = useState('');
  const [selectedColor, setSelectedColor] = useState<string | undefined>();
  const [selectedCollection, setSelectedCollection] = useState<string | undefined>();

  const [isSaving, setIsSaving] = useState(false);

  const [showNewCollection, setShowNewCollection] = useState(false);
  const [newCollectionName, setNewCollectionName] = useState('');

  const noteRef = useRef<TextInput>(null);
  const tagsInitialized = useRef(false);

  useEffect(() => {
    if (bookmark && !tagsInitialized.current) {
      tagsInitialized.current = true;
      setTitle(bookmark.title);
      setDescription(bookmark.description);
      setTags(bookmark.tags);
      setNote(bookmark.note || '');
      setSelectedColor(bookmark.color);
      setSelectedCollection(bookmark.collectionId);
    }
  }, [bookmark]);

  useEffect(() => {
    if (focus === 'note') {
      setTimeout(() => noteRef.current?.focus(), 300);
    }
  }, [focus]);

  const hasChanges = bookmark
    ? title !== bookmark.title ||
      description !== bookmark.description ||
      JSON.stringify(tags) !== JSON.stringify(bookmark.tags) ||
      note !== (bookmark.note || '') ||
      selectedColor !== bookmark.color ||
      selectedCollection !== bookmark.collectionId
    : false;

  const handleReset = () => {
    if (!bookmark) return;
    setTitle(bookmark.title);
    setDescription(bookmark.description);
    setTags(bookmark.tags);
    setNote(bookmark.note || '');
    setSelectedColor(bookmark.color);
    setSelectedCollection(bookmark.collectionId);
  };

  const handleSave = async () => {
    if (!id) return;
    setIsSaving(true);
    await updateBookmark(id, {
      title,
      description,
      tags,
      note: note || undefined,
      color: selectedColor,
      collectionId: selectedCollection,
    });
    setIsSaving(false);
    router.back();
  };

  const handleCreateCollection = async () => {
    const name = newCollectionName.trim();
    if (!name) return;
    const col = await addCollection(name);
    setSelectedCollection(col.id);
    setShowNewCollection(false);
    setNewCollectionName('');
  };

  if (!bookmark) {
    return (
      <View style={[styles.container, { paddingTop: insets.top }]}>
        <Text style={styles.errorText}>Favori introuvable</Text>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={[styles.container, { paddingTop: insets.top }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.headerBtn}>
          <MaterialCommunityIcons
            name="close"
            size={24}
            color={colors.textPrimary}
          />
        </Pressable>
        <Text style={styles.headerTitle}>Modifier</Text>
        <View style={styles.headerBtn} />
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.urlDisplay}>
          <MaterialCommunityIcons
            name="link-variant"
            size={16}
            color={colors.textTertiary}
          />
          <Text style={styles.urlText} numberOfLines={1}>
            {bookmark.url}
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionLabel}>TITRE</Text>
          <TextInput
            style={styles.textInput}
            value={title}
            onChangeText={setTitle}
            placeholderTextColor={colors.textTertiary}
            multiline
          />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionLabel}>DESCRIPTION</Text>
          <TextInput
            style={[styles.textInput, styles.textAreaInput]}
            value={description}
            onChangeText={setDescription}
            placeholderTextColor={colors.textTertiary}
            multiline
            numberOfLines={3}
            textAlignVertical="top"
          />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionLabel}>COLLECTION</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.collectionChips}
          >
            <Pressable
              style={[styles.chip, !selectedCollection && styles.chipActive]}
              onPress={() => setSelectedCollection(undefined)}
            >
              <Text
                style={[
                  styles.chipText,
                  !selectedCollection && styles.chipTextActive,
                ]}
              >
                Sans collection
              </Text>
            </Pressable>
            {collections.map((col) => (
              <Pressable
                key={col.id}
                style={[
                  styles.chip,
                  selectedCollection === col.id && styles.chipActive,
                ]}
                onPress={() => setSelectedCollection(col.id)}
              >
                <Text
                  style={[
                    styles.chipText,
                    selectedCollection === col.id && styles.chipTextActive,
                  ]}
                >
                  {col.name}
                </Text>
              </Pressable>
            ))}
            <Pressable
              style={styles.chipAdd}
              onPress={() => { setNewCollectionName(''); setShowNewCollection(true); }}
            >
              <MaterialCommunityIcons name="plus" size={18} color={colors.accent} />
              <Text style={styles.chipAddText}>Nouvelle</Text>
            </Pressable>
          </ScrollView>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionLabel}>TAGS</Text>
          <TagInput tags={tags} onChange={setTags} />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionLabel}>NOTE</Text>
          <TextInput
            ref={noteRef}
            style={[styles.textInput, styles.textAreaInput]}
            value={note}
            onChangeText={setNote}
            placeholder="Ajouter une note..."
            placeholderTextColor={colors.textTertiary}
            multiline
            numberOfLines={4}
            textAlignVertical="top"
          />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionLabel}>COULEUR</Text>
          <ColorPicker value={selectedColor} onChange={setSelectedColor} />
        </View>

        <View style={{ height: 120 }} />
      </ScrollView>
      <SaveBar
        visible={hasChanges}
        isSaving={isSaving}
        onSave={handleSave}
        onReset={handleReset}
      />
      <Modal
        visible={showNewCollection}
        transparent
        animationType="fade"
        onRequestClose={() => setShowNewCollection(false)}
      >
        <Pressable
          style={styles.modalOverlay}
          onPress={() => setShowNewCollection(false)}
        >
          <Pressable style={styles.modalContent} onPress={() => {}}>
            <Text style={styles.modalTitle}>Nouvelle collection</Text>
            <TextInput
              style={styles.modalInput}
              value={newCollectionName}
              onChangeText={setNewCollectionName}
              placeholder="Nom de la collection"
              placeholderTextColor={colors.textTertiary}
              autoFocus
              returnKeyType="done"
              onSubmitEditing={handleCreateCollection}
            />
            <View style={styles.modalButtons}>
              <Pressable
                style={styles.modalBtnCancel}
                onPress={() => setShowNewCollection(false)}
              >
                <Text style={styles.modalBtnCancelText}>Annuler</Text>
              </Pressable>
              <Pressable
                style={[
                  styles.modalBtnCreate,
                  !newCollectionName.trim() && styles.modalBtnDisabled,
                ]}
                onPress={handleCreateCollection}
                disabled={!newCollectionName.trim()}
              >
                <Text style={styles.modalBtnCreateText}>Créer</Text>
              </Pressable>
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </KeyboardAvoidingView>
  );
}

