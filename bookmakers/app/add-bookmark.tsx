import { useMemo, useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  Pressable,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';

import { UrlPreviewCard } from '@/components/url-preview-card';
import { TagInput } from '@/components/tag-input';
import { ColorPicker } from '@/components/color-picker';
import { SaveBar } from '@/components/save-bar';
import { useBookmarks } from '@/store/useBookmarks';
import { useCollections } from '@/store/useCollections';
import { fetchUrlMetadata, type UrlMetadata } from '@/lib/metadata';
import { useAppColors } from '@/store/ThemeContext';

export default function AddBookmarkScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { addBookmarkFromMetadata } = useBookmarks();
  const { collections } = useCollections();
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
    urlRow: {
      flexDirection: 'row',
      gap: 10,
    },
    urlInput: {
      flex: 1,
      backgroundColor: colors.surface,
      borderRadius: 12,
      paddingHorizontal: 16,
      paddingVertical: 12,
      color: colors.textPrimary,
      fontSize: 15,
    },
    previewBtn: {
      backgroundColor: colors.accent,
      borderRadius: 12,
      paddingHorizontal: 16,
      alignItems: 'center',
      justifyContent: 'center',
    },
    previewBtnDisabled: {
      opacity: 0.5,
    },
    previewBtnText: {
      color: '#FFFFFF',
      fontSize: 14,
      fontWeight: '600',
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
    noteInput: {
      backgroundColor: colors.surface,
      borderRadius: 12,
      paddingHorizontal: 16,
      paddingVertical: 12,
      color: colors.textPrimary,
      fontSize: 14,
      minHeight: 80,
    },
  }), [colors]);

  const [url, setUrl] = useState('');
  const [metadata, setMetadata] = useState<UrlMetadata | null>(null);
  const [isLoadingPreview, setIsLoadingPreview] = useState(false);
  const [previewError, setPreviewError] = useState(false);
  const [selectedCollection, setSelectedCollection] = useState<string | undefined>();
  const [tags, setTags] = useState<string[]>([]);
  const [note, setNote] = useState('');
  const [selectedColor, setSelectedColor] = useState<string | undefined>();
  const [isSaving, setIsSaving] = useState(false);

  const handlePreview = async () => {
    if (!url.trim()) return;
    setIsLoadingPreview(true);
    setPreviewError(false);
    setMetadata(null);
    try {
      const normalizedUrl = url.startsWith('http') ? url : `https://${url}`;
      const data = await fetchUrlMetadata(normalizedUrl);
      setMetadata(data);
    } catch {
      setPreviewError(true);
    } finally {
      setIsLoadingPreview(false);
    }
  };

  const handleReset = () => {
    setSelectedCollection(undefined);
    setTags([]);
    setNote('');
    setSelectedColor(undefined);
  };

  const handleSave = async () => {
    if (!metadata) return;
    setIsSaving(true);
    try {
      await addBookmarkFromMetadata(
        metadata,
        selectedCollection,
        tags,
        note || undefined,
        selectedColor
      );
      router.back();
    } catch {
      setIsSaving(false);
    }
  };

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
        <Text style={styles.headerTitle}>Nouveau favori</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.urlRow}>
          <TextInput
            style={styles.urlInput}
            value={url}
            onChangeText={setUrl}
            placeholder="Coller une URL..."
            placeholderTextColor={colors.textTertiary}
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="url"
            returnKeyType="go"
            onSubmitEditing={handlePreview}
          />
          <Pressable
            style={[
              styles.previewBtn,
              !url.trim() && styles.previewBtnDisabled,
            ]}
            onPress={handlePreview}
            disabled={!url.trim() || isLoadingPreview}
          >
            {isLoadingPreview ? (
              <ActivityIndicator color="#FFFFFF" size="small" />
            ) : (
              <Text style={styles.previewBtnText}>Aperçu</Text>
            )}
          </Pressable>
        </View>

        {(isLoadingPreview || metadata || previewError) && (
          <UrlPreviewCard
            metadata={metadata}
            isLoading={isLoadingPreview}
            error={previewError}
          />
        )}

        {metadata && (
          <>
            <View style={styles.section}>
              <Text style={styles.sectionLabel}>COLLECTION</Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.collectionChips}
              >
                <Pressable
                  style={[
                    styles.chip,
                    !selectedCollection && styles.chipActive,
                  ]}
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
              </ScrollView>
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionLabel}>TAGS</Text>
              <TagInput tags={tags} onChange={setTags} />
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionLabel}>NOTE</Text>
              <TextInput
                style={styles.noteInput}
                value={note}
                onChangeText={setNote}
                placeholder="Ajouter une note..."
                placeholderTextColor={colors.textTertiary}
                multiline
                numberOfLines={3}
                textAlignVertical="top"
              />
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionLabel}>COULEUR</Text>
              <ColorPicker value={selectedColor} onChange={setSelectedColor} />
            </View>
          </>
        )}

        <View style={{ height: 120 }} />
      </ScrollView>

      <SaveBar
        visible={!!metadata}
        isSaving={isSaving}
        onSave={handleSave}
        onReset={handleReset}
      />
    </KeyboardAvoidingView>
  );
}
