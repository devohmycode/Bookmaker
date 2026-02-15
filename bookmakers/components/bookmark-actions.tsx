import { useMemo, useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  Pressable,
  Modal,
  ScrollView,
  Linking,
  Share,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard';
import { useRouter, type Href } from 'expo-router';

import { openBrowserAsync, WebBrowserPresentationStyle } from 'expo-web-browser';

import { useAppColors, useAppFont, useBrowserPreference } from '@/store/ThemeContext';
import { useIsPro } from '@/store/SubscriptionContext';
import type { AppColorScheme } from '@/constants/theme';
import { BookmarkCard } from '@/components/bookmark-card';
import type { Bookmark } from '@/types/bookmark';

interface BookmarkActionsProps {
  bookmark: Bookmark | null;
  visible: boolean;
  onClose: () => void;
  onDelete?: (id: string) => Promise<void> | void;
  onTogglePin?: (id: string) => Promise<void> | void;
  onEdit?: (id: string) => void;
  onUpdate?: (id: string, updates: Partial<Bookmark>) => Promise<void> | void;
}

export function BookmarkActions({
  bookmark,
  visible,
  onClose,
  onDelete,
  onTogglePin,
  onEdit,
}: BookmarkActionsProps) {
  const router = useRouter();
  const colors = useAppColors();
  const appFont = useAppFont();
  const { browserPreference } = useBrowserPreference();
  const isPro = useIsPro();
  const [showConfirmDelete, setShowConfirmDelete] = useState(false);

  const styles = useMemo(() => StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },
    scrollView: {
      flex: 1,
    },
    cardWrapper: {
      paddingHorizontal: 20,
      paddingTop: 20,
    },
    metaSection: {
      paddingHorizontal: 20,
      paddingVertical: 16,
    },
    sourceName: {
      color: colors.sourceBlue,
      fontSize: 14,
      fontWeight: '600',
      letterSpacing: 0.1,
      marginBottom: 8,
    },
    fullTitle: {
      color: colors.textPrimary,
      fontSize: 18,
      ...(appFont.boldFamily
        ? { fontFamily: appFont.boldFamily, fontWeight: 'normal' as const }
        : { fontWeight: '700' as const }),
      lineHeight: 24,
      marginBottom: 8,
    },
    fullDescription: {
      color: colors.textSecondary,
      fontSize: 14,
      lineHeight: 20,
      ...(appFont.regularFamily ? { fontFamily: appFont.regularFamily } : {}),
    },
    quickActions: {
      flexDirection: 'row',
      justifyContent: 'center',
      marginHorizontal: 20,
      marginBottom: 16,
      gap: 28,
    },
    quickAction: {
      alignItems: 'center',
      gap: 6,
    },
    quickActionIconCircle: {
      width: 48,
      height: 48,
      borderRadius: 24,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: '#49454F',
      alignItems: 'center',
      justifyContent: 'center',
    },
    quickActionDanger: {
      borderColor: 'rgba(255, 69, 58, 0.3)',
    },
    quickActionLabel: {
      fontSize: 12,
      fontWeight: '500',
      color: colors.textSecondary,
      letterSpacing: 0.4,
    },
    actionsList: {
      marginHorizontal: 20,
      backgroundColor: colors.surface,
      borderRadius: 16,
      overflow: 'hidden',
    },
    actionDivider: {
      height: 1,
      backgroundColor: '#49454F',
      marginLeft: 56,
      opacity: 0.4,
    },
    actionItem: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 16,
      paddingVertical: 14,
      gap: 0,
    },
    actionItemPressed: {
      backgroundColor: 'rgba(255,255,255,0.06)',
    },
    actionIconContainer: {
      width: 40,
      height: 40,
      borderRadius: 20,
      alignItems: 'center',
      justifyContent: 'center',
    },
    actionItemContent: {
      flex: 1,
      marginLeft: 4,
    },
    actionLabel: {
      color: colors.textPrimary,
      fontSize: 15,
      fontWeight: '400',
      letterSpacing: 0.15,
    },
    actionSub: {
      color: colors.textTertiary,
      fontSize: 12,
      marginTop: 2,
      letterSpacing: 0.4,
    },
    proBadge: {
      backgroundColor: colors.accent,
      borderRadius: 12,
      paddingHorizontal: 10,
      paddingVertical: 3,
      marginLeft: 8,
    },
    proBadgeText: {
      color: '#FFFFFF',
      fontSize: 11,
      fontWeight: '700',
      letterSpacing: 0.5,
    },
    bottomBar: {
      position: 'absolute',
      bottom: 30,
      right: 20,
    },
    openButton: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      backgroundColor: colors.accent,
      borderRadius: 16,
      paddingHorizontal: 20,
      paddingVertical: 16,
      elevation: 3,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.3,
      shadowRadius: 3,
    },
    openText: {
      color: '#FFFFFF',
      fontSize: 14,
      fontWeight: '600',
      letterSpacing: 0.1,
    },
    // Confirm delete dialog
    confirmOverlay: {
      flex: 1,
      backgroundColor: 'rgba(0,0,0,0.6)',
      justifyContent: 'center',
      alignItems: 'center',
      padding: 24,
    },
    confirmCard: {
      backgroundColor: colors.surface,
      borderRadius: 20,
      padding: 24,
      width: '100%',
      maxWidth: 320,
      gap: 16,
    },
    confirmTitle: {
      color: colors.textPrimary,
      fontSize: 18,
      fontWeight: '600',
      textAlign: 'center',
    },
    confirmMessage: {
      color: colors.textSecondary,
      fontSize: 14,
      lineHeight: 20,
      textAlign: 'center',
    },
    confirmButtons: {
      flexDirection: 'row',
      gap: 12,
      marginTop: 4,
    },
    confirmBtnCancel: {
      flex: 1,
      paddingVertical: 12,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: '#49454F',
      alignItems: 'center',
    },
    confirmBtnCancelText: {
      color: colors.textSecondary,
      fontSize: 15,
      fontWeight: '500',
    },
    confirmBtnDelete: {
      flex: 1,
      paddingVertical: 12,
      borderRadius: 12,
      backgroundColor: colors.danger,
      alignItems: 'center',
    },
    confirmBtnDeleteText: {
      color: '#FFFFFF',
      fontSize: 15,
      fontWeight: '600',
    },
  }), [colors, appFont]);

  if (!bookmark) return null;

  const handleCopy = async () => {
    await Clipboard.setStringAsync(bookmark.url);
  };

  const handleShare = () => {
    Share.share({ url: bookmark.url, message: bookmark.url });
  };

  const handleDelete = () => {
    setShowConfirmDelete(true);
  };

  const confirmDelete = async () => {
    const id = bookmark.id;
    setShowConfirmDelete(false);
    onClose();
    await onDelete?.(id);
  };

  const handleEdit = () => {
    onClose();
    if (onEdit) {
      onEdit(bookmark.id);
    } else {
      router.push(`/edit-bookmark?id=${bookmark.id}` as Href);
    }
  };

  const handleTags = () => {
    onClose();
    router.push(`/edit-bookmark?id=${bookmark.id}&focus=tags` as Href);
  };

  const handlePin = async () => {
    onClose();
    await onTogglePin?.(bookmark.id);
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <View style={styles.container}>
        <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
          <View style={styles.cardWrapper}>
            <BookmarkCard bookmark={bookmark} />
          </View>

          <View style={styles.metaSection}>
            <Text style={styles.sourceName}>{bookmark.sourceName}</Text>
            <Text style={styles.fullTitle} numberOfLines={3}>
              {bookmark.title}
            </Text>
            <Text style={styles.fullDescription} numberOfLines={4}>
              {bookmark.description}
            </Text>
          </View>

          <View style={styles.quickActions}>
            <Pressable style={styles.quickAction} onPress={handleCopy}>
              <View style={styles.quickActionIconCircle}>
                <MaterialCommunityIcons name="content-copy" size={20} color={colors.accent} />
              </View>
              <Text style={styles.quickActionLabel}>Copier</Text>
            </Pressable>
            <Pressable style={styles.quickAction} onPress={handleShare}>
              <View style={styles.quickActionIconCircle}>
                <MaterialCommunityIcons name="share-variant-outline" size={20} color={colors.accent} />
              </View>
              <Text style={styles.quickActionLabel}>Partager</Text>
            </Pressable>
            <Pressable style={styles.quickAction} onPress={handleDelete}>
              <View style={[styles.quickActionIconCircle, styles.quickActionDanger]}>
                <MaterialCommunityIcons name="trash-can-outline" size={20} color={colors.danger} />
              </View>
              <Text style={[styles.quickActionLabel, { color: colors.danger }]}>Supprimer</Text>
            </Pressable>
          </View>

          <View style={styles.actionsList}>
            <ActionItem icon="pencil-outline" label="Modifier le favori" onPress={handleEdit} colors={colors} styles={styles} />
            <View style={styles.actionDivider} />
            <ActionItem
              icon="bell-outline"
              label="Définir un rappel"
              pro={!isPro}
              onPress={() => {
                if (!isPro) {
                  onClose();
                  router.push('/paywall' as Href);
                }
              }}
              colors={colors}
              styles={styles}
            />
            <View style={styles.actionDivider} />
            <ActionItem
              icon="pound"
              label="Gérer les étiquettes"
              subtitle={bookmark.tags.map((t) => `#${t}`).join(', ')}
              onPress={handleTags}
              colors={colors}
              styles={styles}
            />
            <View style={styles.actionDivider} />
            <ActionItem
              icon="pin-outline"
              label={bookmark.isPinned ? 'Désépingler' : 'Épingler en haut'}
              subtitle="Gardez ce favori en haut pour un accès plus rapide"
              onPress={handlePin}
              colors={colors}
              styles={styles}
            />
          </View>

          <View style={{ height: 100 }} />
        </ScrollView>

        <View style={styles.bottomBar}>
          <Pressable
            style={styles.openButton}
            onPress={() => {
              if (browserPreference === 'external') {
                Linking.openURL(bookmark.url);
              } else {
                openBrowserAsync(bookmark.url, {
                  presentationStyle: WebBrowserPresentationStyle.AUTOMATIC,
                });
              }
            }}
          >
            <MaterialCommunityIcons name="link-variant" size={20} color="#FFFFFF" />
            <Text style={styles.openText}>Ouvrir</Text>
          </Pressable>
        </View>
      </View>

      {/* Confirm delete dialog — custom Modal instead of Alert.alert */}
      <Modal
        visible={showConfirmDelete}
        transparent
        animationType="fade"
        onRequestClose={() => setShowConfirmDelete(false)}
      >
        <Pressable style={styles.confirmOverlay} onPress={() => setShowConfirmDelete(false)}>
          <Pressable style={styles.confirmCard} onPress={() => {}}>
            <MaterialCommunityIcons
              name="trash-can-outline"
              size={32}
              color={colors.danger}
              style={{ alignSelf: 'center' }}
            />
            <Text style={styles.confirmTitle}>Supprimer le favori</Text>
            <Text style={styles.confirmMessage}>
              Cette action est irréversible. Le favori sera définitivement supprimé.
            </Text>
            <View style={styles.confirmButtons}>
              <Pressable
                style={styles.confirmBtnCancel}
                onPress={() => setShowConfirmDelete(false)}
              >
                <Text style={styles.confirmBtnCancelText}>Annuler</Text>
              </Pressable>
              <Pressable style={styles.confirmBtnDelete} onPress={confirmDelete}>
                <Text style={styles.confirmBtnDeleteText}>Supprimer</Text>
              </Pressable>
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </Modal>
  );
}

function ActionItem({
  icon,
  label,
  subtitle,
  pro,
  onPress,
  colors,
  styles,
}: {
  icon: string;
  label: string;
  subtitle?: string;
  pro?: boolean;
  onPress?: () => void;
  colors: AppColorScheme;
  styles: any;
}) {
  return (
    <Pressable
      style={({ pressed }) => [styles.actionItem, pressed && styles.actionItemPressed]}
      onPress={onPress}
      android_ripple={{ color: 'rgba(255,255,255,0.08)', borderless: false }}
    >
      <View style={styles.actionIconContainer}>
        <MaterialCommunityIcons
          name={icon as any}
          size={22}
          color={colors.textSecondary}
        />
      </View>
      <View style={styles.actionItemContent}>
        <Text style={styles.actionLabel}>{label}</Text>
        {subtitle && (
          <Text style={styles.actionSub} numberOfLines={1}>
            {subtitle}
          </Text>
        )}
      </View>
      {pro && (
        <View style={styles.proBadge}>
          <Text style={styles.proBadgeText}>PRO</Text>
        </View>
      )}
    </Pressable>
  );
}
