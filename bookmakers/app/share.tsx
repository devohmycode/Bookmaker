import { useEffect, useMemo, useState } from 'react';
import {
  StyleSheet,
  View,
  Pressable,
  ActivityIndicator,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';

import { UrlPreviewCard } from '@/components/url-preview-card';
import { useBookmarks } from '@/store/useBookmarks';
import { fetchUrlMetadata, type UrlMetadata } from '@/lib/metadata';
import { useAppColors } from '@/store/ThemeContext';

export default function ShareScreen() {
  const { url } = useLocalSearchParams<{ url: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { addBookmarkFromMetadata } = useBookmarks();
  const colors = useAppColors();

  const styles = useMemo(() => StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: 'rgba(0, 0, 0, 0.85)',
    },
    cardArea: {
      flex: 1,
      justifyContent: 'center',
      paddingHorizontal: 24,
    },
    fabRow: {
      alignItems: 'flex-end',
      paddingHorizontal: 24,
    },
    fab: {
      width: 56,
      height: 56,
      borderRadius: 28,
      backgroundColor: colors.accent,
      alignItems: 'center',
      justifyContent: 'center',
    },
  }), [colors]);

  const [metadata, setMetadata] = useState<UrlMetadata | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!url) return;
    (async () => {
      try {
        const data = await fetchUrlMetadata(url);
        setMetadata(data);
      } catch {
        // silently fail
      } finally {
        setIsLoading(false);
      }
    })();
  }, [url]);

  const handleSave = () => {
    if (!metadata || isSaving) return;
    setIsSaving(true);
    addBookmarkFromMetadata(metadata)
      .then(() => router.back())
      .catch(() => setIsSaving(false));
  };

  return (
    <View style={styles.container}>
      {/* Card centered */}
      <View style={styles.cardArea}>
        {isLoading ? (
          <ActivityIndicator color={colors.accent} size="large" />
        ) : metadata ? (
          <UrlPreviewCard metadata={metadata} />
        ) : null}
      </View>

      {/* FAB row at bottom */}
      {!isLoading && metadata && (
        <View style={[styles.fabRow, { paddingBottom: insets.bottom + 24 }]}>
          <Pressable style={styles.fab} onPress={handleSave}>
            {isSaving ? (
              <ActivityIndicator color="#FFFFFF" size="small" />
            ) : (
              <MaterialCommunityIcons
                name="tray-arrow-down"
                size={28}
                color="#FFFFFF"
              />
            )}
          </Pressable>
        </View>
      )}
    </View>
  );
}
