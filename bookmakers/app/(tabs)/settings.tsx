import { useMemo, useState } from 'react';
import { StyleSheet, Text, View, ScrollView, Pressable, Switch, Modal, Alert, Linking } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter, type Href } from 'expo-router';

import { useThemeMode, useAppColors, useAppFont, useCollectionStyle, useBrowserPreference, useStartPage, type ThemeMode } from '@/store/ThemeContext';
import { useSubscription } from '@/store/SubscriptionContext';
import { FONT_PRESETS, COLLECTION_STYLES, BROWSER_PREFERENCES, START_PAGES } from '@/constants/theme';

const THEME_OPTIONS: { mode: ThemeMode; label: string; icon: string }[] = [
  { mode: 'system', label: 'Système', icon: 'cellphone-cog' },
  { mode: 'light', label: 'Clair', icon: 'white-balance-sunny' },
  { mode: 'dark', label: 'Sombre', icon: 'moon-waning-crescent' },
];

const THEME_LABEL: Record<ThemeMode, string> = {
  system: 'Système',
  light: 'Clair',
  dark: 'Sombre',
};

// ── Section color accents ──

const SECTION_COLORS: Record<string, string> = {
  Thème: '#A78BFA',
  'Gestion des données': '#F59E0B',
  'Apparence et comportement': '#3B82F6',
  Contact: '#EC4899',
  'À propos': '#6B7280',
};

// ── Setting item ──

interface SettingItemProps {
  icon: string;
  label: string;
  subtitle?: string;
  pro?: boolean;
  toggle?: boolean;
  toggleValue?: boolean;
  onToggle?: (v: boolean) => void;
  iconTint?: string;
  isLast?: boolean;
  onPress?: () => void;
}

function SettingItem({
  icon,
  label,
  subtitle,
  pro,
  toggle,
  toggleValue,
  onToggle,
  iconTint,
  isLast,
  onPress,
}: SettingItemProps) {
  const colors = useAppColors();
  const appFont = useAppFont();
  const resolvedTint = iconTint ?? colors.textSecondary;

  const styles = useMemo(() => StyleSheet.create({
    item: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
    },
    iconCircle: {
      width: 36,
      height: 36,
      borderRadius: 10,
      alignItems: 'center',
      justifyContent: 'center',
    },
    itemBody: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: 13,
      paddingRight: 20,
      gap: 10,
    },
    itemDivider: {
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: colors.separator,
    },
    itemText: {
      flex: 1,
    },
    itemLabel: {
      color: colors.textPrimary,
      fontSize: 15,
      ...(appFont.regularFamily
        ? { fontFamily: appFont.regularFamily, fontWeight: 'normal' as const }
        : { fontWeight: '500' as const }),
    },
    itemSub: {
      color: colors.textTertiary,
      fontSize: 12,
      marginTop: 1,
      ...(appFont.regularFamily
        ? { fontFamily: appFont.regularFamily }
        : {}),
    },
    proBadge: {
      borderWidth: 1,
      borderColor: colors.accent,
      borderRadius: 6,
      paddingHorizontal: 7,
      paddingVertical: 2,
    },
    proBadgeText: {
      color: colors.accent,
      fontSize: 10,
      fontWeight: '700',
      letterSpacing: 0.5,
    },
  }), [colors, appFont]);

  return (
    <Pressable style={styles.item} onPress={onPress}>
      <View style={[styles.iconCircle, { backgroundColor: resolvedTint + '18' }]}>
        <MaterialCommunityIcons name={icon as any} size={20} color={resolvedTint} />
      </View>
      <View style={[styles.itemBody, !isLast && styles.itemDivider]}>
        <View style={styles.itemText}>
          <Text style={styles.itemLabel}>{label}</Text>
          {subtitle ? <Text style={styles.itemSub}>{subtitle}</Text> : null}
        </View>
        {pro && (
          <View style={styles.proBadge}>
            <Text style={styles.proBadgeText}>PRO</Text>
          </View>
        )}
        {toggle ? (
          <Switch
            value={toggleValue}
            onValueChange={onToggle}
            trackColor={{ false: '#3A3A3C', true: colors.accent }}
            thumbColor="#FFFFFF"
          />
        ) : !pro ? (
          <MaterialCommunityIcons name="chevron-right" size={18} color={colors.textTertiary} />
        ) : null}
      </View>
    </Pressable>
  );
}

// ── Section ──

interface SectionProps {
  title: string;
  children: React.ReactNode;
}

function Section({ title, children }: SectionProps) {
  const colors = useAppColors();
  const appFont = useAppFont();
  const color = SECTION_COLORS[title] || colors.textTertiary;

  const styles = useMemo(() => StyleSheet.create({
    section: {
      marginBottom: 24,
    },
    sectionHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      paddingHorizontal: 20,
      marginBottom: 8,
    },
    sectionBar: {
      width: 3,
      height: 14,
      borderRadius: 2,
    },
    sectionTitle: {
      fontSize: 13,
      letterSpacing: 0.8,
      textTransform: 'uppercase',
      ...(appFont.boldFamily
        ? { fontFamily: appFont.boldFamily, fontWeight: 'normal' as const }
        : { fontWeight: '700' as const }),
    },
    sectionItems: {
      paddingLeft: 20,
    },
  }), [colors, appFont]);

  return (
    <View style={styles.section}>
      <View style={styles.sectionHeader}>
        <View style={[styles.sectionBar, { backgroundColor: color }]} />
        <Text style={[styles.sectionTitle, { color }]}>{title}</Text>
      </View>
      <View style={styles.sectionItems}>{children}</View>
    </View>
  );
}

// ── Main ──

export default function SettingsScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [showThemeModal, setShowThemeModal] = useState(false);
  const [showFontModal, setShowFontModal] = useState(false);
  const [showCollectionStyleModal, setShowCollectionStyleModal] = useState(false);
  const [showBrowserModal, setShowBrowserModal] = useState(false);
  const [showStartPageModal, setShowStartPageModal] = useState(false);
  const { themeMode, setThemeMode, dynamicThemeEnabled, setDynamicThemeEnabled, fontId, setFontId } = useThemeMode();
  const { collectionStyle, setCollectionStyle } = useCollectionStyle();
  const { browserPreference, setBrowserPreference } = useBrowserPreference();
  const { startPage, setStartPage } = useStartPage();
  const colors = useAppColors();
  const appFont = useAppFont();
  const { isPro, restore } = useSubscription();

  const handleProFeaturePress = () => {
    if (!isPro) {
      router.push('/paywall' as Href);
    }
  };

  const handleRestore = async () => {
    const restored = await restore();
    Alert.alert(
      restored ? 'Achats restaurés' : 'Aucun achat trouvé',
      restored
        ? 'Vos achats PRO ont été restaurés avec succès.'
        : 'Aucun achat précédent n\'a été trouvé pour ce compte.',
    );
  };

  const styles = useMemo(() => StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },
    header: {
      paddingHorizontal: 20,
      paddingTop: 8,
      paddingBottom: 16,
    },
    headerTitle: {
      color: colors.textPrimary,
      fontSize: 28,
      letterSpacing: -0.5,
      ...(appFont.boldFamily
        ? { fontFamily: appFont.boldFamily, fontWeight: 'normal' as const }
        : { fontWeight: '700' as const }),
    },
    scrollView: {
      flex: 1,
    },

    // ── Banner ──
    banner: {
      flexDirection: 'row',
      alignItems: 'center',
      marginHorizontal: 20,
      marginBottom: 24,
      padding: 14,
      paddingLeft: 0,
      backgroundColor: colors.surface,
      borderRadius: 14,
      overflow: 'hidden',
      gap: 12,
    },
    bannerAccent: {
      width: 4,
      alignSelf: 'stretch',
      backgroundColor: colors.accent,
      borderTopLeftRadius: 14,
      borderBottomLeftRadius: 14,
    },
    bannerIcon: {
      width: 40,
      height: 40,
      borderRadius: 12,
      backgroundColor: colors.accent + '1F',
      alignItems: 'center',
      justifyContent: 'center',
    },
    bannerBody: {
      flex: 1,
    },
    bannerTitle: {
      color: colors.textPrimary,
      fontSize: 15,
      ...(appFont.boldFamily
        ? { fontFamily: appFont.boldFamily, fontWeight: 'normal' as const }
        : { fontWeight: '600' as const }),
    },
    bannerSub: {
      color: colors.textSecondary,
      fontSize: 12,
      marginTop: 2,
      ...(appFont.regularFamily
        ? { fontFamily: appFont.regularFamily }
        : {}),
    },

    // ── Modal ──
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
      padding: 20,
      width: '100%',
      maxWidth: 320,
    },
    modalTitle: {
      color: colors.textPrimary,
      fontSize: 18,
      marginBottom: 16,
      ...(appFont.boldFamily
        ? { fontFamily: appFont.boldFamily, fontWeight: 'normal' as const }
        : { fontWeight: '600' as const }),
    },
    modalOption: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      paddingVertical: 14,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: colors.surfaceLight,
    },
    modalOptionText: {
      flex: 1,
      color: colors.textPrimary,
      fontSize: 15,
      fontWeight: '500',
    },
    modalOptionSelected: {
      color: colors.accent,
    },
    fontPreview: {
      color: colors.textTertiary,
      fontSize: 13,
    },
  }), [colors, appFont]);

  const c = SECTION_COLORS;

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Paramètres</Text>
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* ── Banner ── */}
        <Pressable
          style={styles.banner}
          onPress={() => router.push((isPro ? '/customer-center' : '/paywall') as Href)}
        >
          <View style={styles.bannerAccent} />
          <View style={styles.bannerIcon}>
            <MaterialCommunityIcons name="diamond-stone" size={24} color={colors.accent} />
          </View>
          <View style={styles.bannerBody}>
            <Text style={styles.bannerTitle}>
              {isPro ? 'OhMyCode Pro' : 'Abonnement'}
            </Text>
            <Text style={styles.bannerSub}>
              {isPro
                ? 'Gérer votre abonnement'
                : 'Déverrouillez toutes les fonctionnalités PRO !'}
            </Text>
          </View>
          <MaterialCommunityIcons name="chevron-right" size={20} color={colors.textTertiary} />
        </Pressable>

        {/* ── Thème ── */}
        <Section title="Thème">
          <SettingItem icon="circle-half-full" label="Mode Thème" subtitle={THEME_LABEL[themeMode]} iconTint={c.Thème} onPress={() => setShowThemeModal(true)} />
          <SettingItem
            icon="palette-swatch-variant"
            label="Thèmes dynamiques"
            toggle
            toggleValue={dynamicThemeEnabled}
            onToggle={setDynamicThemeEnabled}
            iconTint={c.Thème}
          />
          <SettingItem
            icon="format-text"
            label="Police d'affichage"
            subtitle={FONT_PRESETS.find((f) => f.id === fontId)?.label}
            iconTint={c.Thème}
            onPress={() => setShowFontModal(true)}
          />
          <SettingItem icon="web" label="Langue" subtitle="Français" iconTint={c.Thème} isLast />
        </Section>

        {/* ── Gestion des données ── */}
        <Section title="Gestion des données">
          <SettingItem
            icon="backup-restore"
            label="Sauvegarde et restauration"
            pro={!isPro}
            iconTint={c['Gestion des données']}
            onPress={isPro ? undefined : handleProFeaturePress}
          />
          <SettingItem icon="tag-multiple-outline" label="Gérer les étiquettes" iconTint={c['Gestion des données']} />
          <SettingItem icon="swap-horizontal" label="Import / Export navigateur" iconTint={c['Gestion des données']} />
          <SettingItem
            icon="monitor"
            label="Connecter au PC"
            pro={!isPro}
            iconTint={c['Gestion des données']}
            onPress={isPro ? undefined : handleProFeaturePress}
          />
          <SettingItem
            icon="restore"
            label="Restaurer les achats"
            iconTint={c['Gestion des données']}
            isLast
            onPress={handleRestore}
          />
        </Section>

        {/* ── Apparence et comportement ── */}
        <Section title="Apparence et comportement">
          <SettingItem icon="tune-variant" label="Personnaliser le favori" iconTint={c['Apparence et comportement']} onPress={() => router.push('/customize-bookmark' as Href)} />
          <SettingItem icon="folder-outline" label="Style de collection" subtitle={COLLECTION_STYLES.find((s) => s.id === collectionStyle)?.label} iconTint={c['Apparence et comportement']} onPress={() => setShowCollectionStyleModal(true)} />
          <SettingItem icon="web" label="Préférence de navigateur" subtitle={BROWSER_PREFERENCES.find((b) => b.id === browserPreference)?.label} iconTint={c['Apparence et comportement']} onPress={() => setShowBrowserModal(true)} />
          <SettingItem icon="home-outline" label="Page de démarrage" subtitle={START_PAGES.find((p) => p.id === startPage)?.label} iconTint={c['Apparence et comportement']} onPress={() => setShowStartPageModal(true)} isLast />
        </Section>

        {/* ── Contact ── */}
        <Section title="Contact">
          <SettingItem icon="email-outline" label="Email" subtitle="ohmycodedev@gmail.com" iconTint={c.Contact} isLast onPress={() => Linking.openURL('mailto:ohmycodedev@gmail.com')} />
        </Section>

        {/* ── À propos ── */}
        <Section title="À propos">
          <SettingItem icon="information-outline" label="Licences" iconTint={c['À propos']} isLast />
        </Section>

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* ── Theme picker modal ── */}
      <Modal
        visible={showThemeModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowThemeModal(false)}
      >
        <Pressable style={styles.modalOverlay} onPress={() => setShowThemeModal(false)}>
          <Pressable style={styles.modalContent} onPress={() => {}}>
            <Text style={styles.modalTitle}>Mode Thème</Text>
            {THEME_OPTIONS.map(({ mode, label, icon }) => {
              const selected = themeMode === mode;
              return (
                <Pressable
                  key={mode}
                  style={styles.modalOption}
                  onPress={async () => {
                    await setThemeMode(mode);
                    setShowThemeModal(false);
                  }}
                >
                  <MaterialCommunityIcons
                    name={icon as any}
                    size={20}
                    color={selected ? colors.accent : colors.textSecondary}
                  />
                  <Text style={[styles.modalOptionText, selected && styles.modalOptionSelected]}>
                    {label}
                  </Text>
                  {selected && (
                    <MaterialCommunityIcons name="check" size={20} color={colors.accent} />
                  )}
                </Pressable>
              );
            })}
          </Pressable>
        </Pressable>
      </Modal>

      {/* ── Font picker modal ── */}
      <Modal
        visible={showFontModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowFontModal(false)}
      >
        <Pressable style={styles.modalOverlay} onPress={() => setShowFontModal(false)}>
          <Pressable style={[styles.modalContent, { maxWidth: 340 }]} onPress={() => {}}>
            <Text style={styles.modalTitle}>Police d'affichage</Text>
            <ScrollView style={{ maxHeight: 400 }} showsVerticalScrollIndicator={false}>
              {FONT_PRESETS.map((preset) => {
                const selected = fontId === preset.id;
                return (
                  <Pressable
                    key={preset.id}
                    style={styles.modalOption}
                    onPress={async () => {
                      await setFontId(preset.id);
                      setShowFontModal(false);
                    }}
                  >
                    <View style={{ flex: 1 }}>
                      <Text
                        style={[
                          styles.modalOptionText,
                          preset.regular
                            ? { fontFamily: preset.regular, fontWeight: 'normal' }
                            : undefined,
                          selected && styles.modalOptionSelected,
                        ]}
                      >
                        {preset.label}
                      </Text>
                      <Text
                        style={[
                          styles.fontPreview,
                          preset.regular
                            ? { fontFamily: preset.regular, fontWeight: 'normal' }
                            : undefined,
                        ]}
                      >
                        {preset.sample}
                      </Text>
                    </View>
                    {selected && (
                      <MaterialCommunityIcons name="check" size={20} color={colors.accent} />
                    )}
                  </Pressable>
                );
              })}
            </ScrollView>
          </Pressable>
        </Pressable>
      </Modal>

      {/* ── Browser preference modal ── */}
      <Modal
        visible={showBrowserModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowBrowserModal(false)}
      >
        <Pressable style={styles.modalOverlay} onPress={() => setShowBrowserModal(false)}>
          <Pressable style={styles.modalContent} onPress={() => {}}>
            <Text style={styles.modalTitle}>Préférence de navigateur</Text>
            {BROWSER_PREFERENCES.map(({ id, label, icon }) => {
              const selected = browserPreference === id;
              return (
                <Pressable
                  key={id}
                  style={styles.modalOption}
                  onPress={async () => {
                    await setBrowserPreference(id);
                    setShowBrowserModal(false);
                  }}
                >
                  <MaterialCommunityIcons
                    name={icon as any}
                    size={20}
                    color={selected ? colors.accent : colors.textSecondary}
                  />
                  <Text style={[styles.modalOptionText, selected && styles.modalOptionSelected]}>
                    {label}
                  </Text>
                  {selected && (
                    <MaterialCommunityIcons name="check" size={20} color={colors.accent} />
                  )}
                </Pressable>
              );
            })}
          </Pressable>
        </Pressable>
      </Modal>

      {/* ── Start page picker modal ── */}
      <Modal
        visible={showStartPageModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowStartPageModal(false)}
      >
        <Pressable style={styles.modalOverlay} onPress={() => setShowStartPageModal(false)}>
          <Pressable style={styles.modalContent} onPress={() => {}}>
            <Text style={styles.modalTitle}>Page de démarrage</Text>
            {START_PAGES.map(({ id, label, icon }) => {
              const selected = startPage === id;
              return (
                <Pressable
                  key={id}
                  style={styles.modalOption}
                  onPress={async () => {
                    await setStartPage(id);
                    setShowStartPageModal(false);
                  }}
                >
                  <MaterialCommunityIcons
                    name={icon as any}
                    size={20}
                    color={selected ? colors.accent : colors.textSecondary}
                  />
                  <Text style={[styles.modalOptionText, selected && styles.modalOptionSelected]}>
                    {label}
                  </Text>
                  {selected && (
                    <MaterialCommunityIcons name="check" size={20} color={colors.accent} />
                  )}
                </Pressable>
              );
            })}
          </Pressable>
        </Pressable>
      </Modal>

      {/* ── Collection style picker modal ── */}
      <Modal
        visible={showCollectionStyleModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowCollectionStyleModal(false)}
      >
        <Pressable style={styles.modalOverlay} onPress={() => setShowCollectionStyleModal(false)}>
          <Pressable style={styles.modalContent} onPress={() => {}}>
            <Text style={styles.modalTitle}>Style de collection</Text>
            {COLLECTION_STYLES.map(({ id, label, icon }) => {
              const selected = collectionStyle === id;
              return (
                <Pressable
                  key={id}
                  style={styles.modalOption}
                  onPress={async () => {
                    await setCollectionStyle(id);
                    setShowCollectionStyleModal(false);
                  }}
                >
                  <MaterialCommunityIcons
                    name={icon as any}
                    size={20}
                    color={selected ? colors.accent : colors.textSecondary}
                  />
                  <Text style={[styles.modalOptionText, selected && styles.modalOptionSelected]}>
                    {label}
                  </Text>
                  {selected && (
                    <MaterialCommunityIcons name="check" size={20} color={colors.accent} />
                  )}
                </Pressable>
              );
            })}
          </Pressable>
        </Pressable>
      </Modal>

    </View>
  );
}
