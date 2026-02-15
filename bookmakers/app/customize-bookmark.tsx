import { useMemo } from 'react';
import { StyleSheet, Text, View, ScrollView, Pressable, Switch } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

import { useAppColors, useAppFont } from '@/store/ThemeContext';
import { useBookmarkDisplay, DEFAULT_DISPLAY, type BookmarkDisplaySettings } from '@/store/BookmarkDisplayContext';
import { useSubscription } from '@/store/SubscriptionContext';

// ── Discrete slider ──

interface StepSliderProps {
  min: number;
  max: number;
  value: number;
  onChange: (v: number) => void;
  colors: ReturnType<typeof useAppColors>;
}

function StepSlider({ min, max, value, onChange, colors }: StepSliderProps) {
  const steps = Array.from({ length: max - min + 1 }, (_, i) => min + i);

  const styles = useMemo(() => StyleSheet.create({
    container: {
      flexDirection: 'row',
      alignItems: 'center',
      height: 40,
      marginTop: 4,
      marginBottom: 4,
    },
    track: {
      flex: 1,
      height: 4,
      backgroundColor: colors.surfaceElevated,
      borderRadius: 2,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginHorizontal: 4,
    },
    dot: {
      width: 14,
      height: 14,
      borderRadius: 7,
      backgroundColor: colors.surfaceElevated,
    },
    dotActive: {
      backgroundColor: colors.accent,
    },
    dotSelected: {
      width: 20,
      height: 20,
      borderRadius: 10,
      backgroundColor: colors.accent,
    },
    label: {
      color: colors.textSecondary,
      fontSize: 14,
      fontWeight: '600',
      minWidth: 20,
      textAlign: 'center',
    },
  }), [colors]);

  return (
    <View style={styles.container}>
      <View style={styles.track}>
        {steps.map((step) => {
          const isSelected = step === value;
          const isBelow = step <= value;
          return (
            <Pressable
              key={step}
              onPress={() => onChange(step)}
              hitSlop={8}
            >
              <View style={[
                styles.dot,
                isBelow && styles.dotActive,
                isSelected && styles.dotSelected,
              ]} />
            </Pressable>
          );
        })}
      </View>
      <Text style={styles.label}>{value}</Text>
    </View>
  );
}

// ── Setting row ──

interface SettingRowProps {
  icon: string;
  label: string;
  subtitle?: string;
  value: boolean;
  onToggle: (v: boolean) => void;
  pro?: boolean;
  isLast?: boolean;
  colors: ReturnType<typeof useAppColors>;
  appFont: ReturnType<typeof useAppFont>;
}

function SettingRow({ icon, label, subtitle, value, onToggle, pro, isLast, colors, appFont }: SettingRowProps) {
  const styles = useMemo(() => StyleSheet.create({
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      paddingVertical: 12,
      borderBottomWidth: isLast ? 0 : StyleSheet.hairlineWidth,
      borderBottomColor: colors.separator,
    },
    iconCircle: {
      width: 36,
      height: 36,
      borderRadius: 10,
      backgroundColor: colors.surfaceLight,
      alignItems: 'center',
      justifyContent: 'center',
    },
    body: {
      flex: 1,
    },
    label: {
      color: colors.textPrimary,
      fontSize: 15,
      ...(appFont.regularFamily
        ? { fontFamily: appFont.regularFamily, fontWeight: 'normal' as const }
        : { fontWeight: '500' as const }),
    },
    sub: {
      color: colors.textTertiary,
      fontSize: 12,
      marginTop: 1,
    },
  }), [colors, appFont, isLast]);

  return (
    <View style={styles.row}>
      <View style={styles.iconCircle}>
        <MaterialCommunityIcons name={icon as any} size={20} color={colors.textSecondary} />
      </View>
      <View style={styles.body}>
        <Text style={styles.label}>{label}</Text>
        {subtitle ? <Text style={styles.sub}>{subtitle}</Text> : null}
      </View>
      {pro && (
        <View style={{ borderWidth: 1, borderColor: colors.accent, borderRadius: 6, paddingHorizontal: 7, paddingVertical: 2 }}>
          <Text style={{ color: colors.accent, fontSize: 10, fontWeight: '700', letterSpacing: 0.5 }}>PRO</Text>
        </View>
      )}
      <Switch
        value={value}
        onValueChange={onToggle}
        trackColor={{ false: '#3A3A3C', true: colors.accent }}
        thumbColor="#FFFFFF"
      />
    </View>
  );
}

// ── Section header ──

function SectionHeader({ title, pro, colors, appFont }: {
  title: string;
  pro?: boolean;
  colors: ReturnType<typeof useAppColors>;
  appFont: ReturnType<typeof useAppFont>;
}) {
  const styles = useMemo(() => StyleSheet.create({
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginTop: 28,
      marginBottom: 4,
    },
    title: {
      color: colors.textSecondary,
      fontSize: 13,
      letterSpacing: 0.5,
      textTransform: 'uppercase',
      ...(appFont.boldFamily
        ? { fontFamily: appFont.boldFamily, fontWeight: 'normal' as const }
        : { fontWeight: '600' as const }),
    },
  }), [colors, appFont]);

  return (
    <View style={styles.header}>
      <Text style={styles.title}>{title}</Text>
      {pro && (
        <View style={{ borderWidth: 1, borderColor: colors.accent, borderRadius: 6, paddingHorizontal: 7, paddingVertical: 2 }}>
          <Text style={{ color: colors.accent, fontSize: 10, fontWeight: '700', letterSpacing: 0.5 }}>PRO</Text>
        </View>
      )}
    </View>
  );
}

// ── Preview card ──

function PreviewCard({ settings, colors, appFont }: {
  settings: BookmarkDisplaySettings;
  colors: ReturnType<typeof useAppColors>;
  appFont: ReturnType<typeof useAppFont>;
}) {
  const sampleTags = ['actualités', 'samsung', 'galaxy', 'one ui', '+2'];
  const visibleTags = settings.showTags ? sampleTags.slice(0, settings.maxTags) : [];

  const styles = useMemo(() => StyleSheet.create({
    card: {
      backgroundColor: colors.surface,
      borderRadius: 16,
      overflow: 'hidden',
      marginBottom: 8,
    },
    image: {
      width: '100%',
      height: settings.limitThumbnailHeight ? 160 : 220,
      backgroundColor: colors.surfaceElevated,
    },
    content: {
      padding: 14,
      gap: 6,
    },
    sourceRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
    },
    sourceName: {
      color: colors.sourceBlue,
      fontSize: 13,
      fontWeight: '600',
      ...(appFont.regularFamily ? { fontFamily: appFont.regularFamily } : {}),
    },
    title: {
      color: colors.textPrimary,
      fontSize: 16,
      lineHeight: 22,
      ...(appFont.boldFamily
        ? { fontFamily: appFont.boldFamily, fontWeight: 'normal' as const }
        : { fontWeight: '700' as const }),
    },
    subtitle: {
      color: colors.textSecondary,
      fontSize: 13,
      lineHeight: 18,
      ...(appFont.regularFamily ? { fontFamily: appFont.regularFamily } : {}),
    },
    tagsRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 6,
      marginTop: 4,
    },
    tag: {
      backgroundColor: colors.tagBg,
      borderWidth: 1,
      borderColor: colors.tagBorder,
      borderRadius: 6,
      paddingHorizontal: 8,
      paddingVertical: 3,
    },
    tagText: {
      color: colors.textSecondary,
      fontSize: 12,
    },
    noteBox: {
      backgroundColor: colors.surfaceLight,
      borderRadius: 8,
      padding: 10,
      marginTop: 4,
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
      marginTop: 2,
    },
    dateText: {
      color: colors.textTertiary,
      fontSize: 11,
    },
    pinIcon: {
      marginLeft: 'auto',
    },
  }), [colors, appFont, settings.limitThumbnailHeight]);

  return (
    <View style={styles.card}>
      {settings.showThumbnail && (
        <View style={styles.image}>
          <MaterialCommunityIcons
            name="image-outline"
            size={48}
            color={colors.textTertiary}
            style={{ alignSelf: 'center', marginTop: settings.limitThumbnailHeight ? 56 : 86 }}
          />
        </View>
      )}

      <View style={styles.content}>
        {settings.showSiteName && (
          <View style={styles.sourceRow}>
            <MaterialCommunityIcons name="web" size={14} color={colors.sourceBlue} />
            {settings.showTimeIcons && (
              <MaterialCommunityIcons name="bell-outline" size={14} color={colors.textTertiary} />
            )}
            <Text style={styles.sourceName}>Pixel News</Text>
            {settings.showPinIcon && (
              <View style={styles.pinIcon}>
                <MaterialCommunityIcons name="pin" size={14} color={colors.accent} />
              </View>
            )}
          </View>
        )}

        {settings.showTitle && (
          <Text style={styles.title} numberOfLines={settings.titleMaxLines}>
            Le déploiement de One UI 7 reprend mondialement pour l...
          </Text>
        )}

        {settings.showSubtitle && (
          <Text style={styles.subtitle} numberOfLines={settings.subtitleMaxLines}>
            Après avoir repris en Corée la semaine dernière, Samsung a de ...
          </Text>
        )}

        {visibleTags.length > 0 && (
          <View style={styles.tagsRow}>
            {visibleTags.map((tag) => (
              <View key={tag} style={styles.tag}>
                <Text style={styles.tagText}>{tag}</Text>
              </View>
            ))}
          </View>
        )}

        {settings.showNote && (
          <View style={styles.noteBox}>
            <Text style={styles.noteText} numberOfLines={settings.noteMaxLines}>
              Comprend les détails clés de la nouvelle mise à jour One UI 7
            </Text>
          </View>
        )}

        {(settings.showCreatedAt || settings.showReadingTime) && (
          <View style={styles.dateRow}>
            {settings.showCreatedAt && (
              <>
                {settings.showTimeIcons && (
                  <MaterialCommunityIcons name="clock-outline" size={12} color={colors.textTertiary} />
                )}
                <Text style={styles.dateText}>15 fév. 2026</Text>
              </>
            )}
            {settings.showReadingTime && (
              <>
                {settings.showCreatedAt && <Text style={styles.dateText}> · </Text>}
                <MaterialCommunityIcons name="book-open-outline" size={12} color={colors.textTertiary} />
                <Text style={styles.dateText}> 5 min de lecture</Text>
              </>
            )}
          </View>
        )}
      </View>
    </View>
  );
}

// ── Main screen ──

export default function CustomizeBookmarkScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const colors = useAppColors();
  const appFont = useAppFont();
  const { settings, update, reset } = useBookmarkDisplay();
  const { isPro } = useSubscription();

  const proGate = (key: keyof BookmarkDisplaySettings, value: any) => {
    // Free users can still toggle; PRO badge is informational
    update(key, value);
  };

  const styles = useMemo(() => StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      paddingHorizontal: 16,
      paddingTop: 8,
      paddingBottom: 12,
    },
    backBtn: {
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
    scroll: {
      flex: 1,
    },
    content: {
      paddingHorizontal: 20,
    },
    resetBtn: {
      marginTop: 32,
      marginBottom: 40,
      alignItems: 'center',
      paddingVertical: 14,
      borderRadius: 14,
      borderWidth: 1,
      borderColor: colors.separator,
    },
    resetText: {
      color: colors.textPrimary,
      fontSize: 15,
      ...(appFont.regularFamily
        ? { fontFamily: appFont.regularFamily, fontWeight: 'normal' as const }
        : { fontWeight: '500' as const }),
    },
  }), [colors, appFont]);

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <Pressable style={styles.backBtn} onPress={() => router.back()}>
          <MaterialCommunityIcons name="arrow-left" size={24} color={colors.textPrimary} />
        </Pressable>
        <Text style={styles.headerTitle}>Personnaliser le favori</Text>
      </View>

      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.content}>
          {/* Preview */}
          <PreviewCard settings={settings} colors={colors} appFont={appFont} />

          {/* ── Miniature ── */}
          <SectionHeader title="Miniature" colors={colors} appFont={appFont} />
          <SettingRow
            icon="image-outline"
            label="Afficher la miniature du domaine"
            subtitle="Utilise une miniature de domaine en guise d'image par défaut"
            value={settings.showThumbnail}
            onToggle={(v) => update('showThumbnail', v)}
            colors={colors}
            appFont={appFont}
          />
          <SettingRow
            icon="arrow-collapse-vertical"
            label="Limiter la hauteur de la miniature"
            subtitle="Limitez la hauteur des miniatures verticales hautes pour un meilleur agencement"
            value={settings.limitThumbnailHeight}
            onToggle={(v) => update('limitThumbnailHeight', v)}
            colors={colors}
            appFont={appFont}
            isLast
          />

          {/* ── Étiquettes ── */}
          <SectionHeader title="Étiquettes" colors={colors} appFont={appFont} />
          <SettingRow
            icon="pound"
            label="Afficher les tags"
            subtitle="Affiche les tags sur les favoris pour un accès rapide en appuyant dessus."
            value={settings.showTags}
            onToggle={(v) => update('showTags', v)}
            colors={colors}
            appFont={appFont}
            isLast
          />
          {settings.showTags && (
            <>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 8 }}>
                <View style={{ width: 36, height: 36, borderRadius: 10, backgroundColor: colors.surfaceLight, alignItems: 'center', justifyContent: 'center' }}>
                  <MaterialCommunityIcons name="tag-multiple-outline" size={20} color={colors.textSecondary} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ color: colors.textPrimary, fontSize: 15, ...(appFont.regularFamily ? { fontFamily: appFont.regularFamily, fontWeight: 'normal' as const } : { fontWeight: '500' as const }) }}>
                    Nombre maximum de tags
                  </Text>
                  <Text style={{ color: colors.textTertiary, fontSize: 12, marginTop: 1 }}>
                    Choisissez combien de tags afficher par favori.
                  </Text>
                </View>
              </View>
              <StepSlider min={1} max={5} value={settings.maxTags} onChange={(v) => update('maxTags', v)} colors={colors} />
            </>
          )}

          {/* ── Heure de création ── */}
          <SectionHeader title="Heure de création" colors={colors} appFont={appFont} />
          <SettingRow
            icon="clock-outline"
            label="Afficher l'heure de création"
            subtitle="Afficher quand le signet a été créé"
            value={settings.showCreatedAt}
            onToggle={(v) => update('showCreatedAt', v)}
            colors={colors}
            appFont={appFont}
          />

          {/* ── Temps de lecture ── */}
          <SettingRow
            icon="book-open-outline"
            label="Temps de lecture estimé"
            subtitle="Afficher une estimation du temps de lecture de la page"
            value={settings.showReadingTime}
            onToggle={(v) => update('showReadingTime', v)}
            colors={colors}
            appFont={appFont}
            isLast
          />

          {/* ── Titre ── */}
          <SectionHeader title="Titre" pro colors={colors} appFont={appFont} />
          <SettingRow
            icon="format-title"
            label="Afficher le titre"
            subtitle="Afficher le titre du favori sur chaque élément"
            value={settings.showTitle}
            onToggle={(v) => proGate('showTitle', v)}
            colors={colors}
            appFont={appFont}
            isLast
          />
          {settings.showTitle && (
            <>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 8 }}>
                <View style={{ width: 36, height: 36, borderRadius: 10, backgroundColor: colors.surfaceLight, alignItems: 'center', justifyContent: 'center' }}>
                  <MaterialCommunityIcons name="text-short" size={20} color={colors.textSecondary} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ color: colors.textPrimary, fontSize: 15, ...(appFont.regularFamily ? { fontFamily: appFont.regularFamily, fontWeight: 'normal' as const } : { fontWeight: '500' as const }) }}>
                    Lignes maximales
                  </Text>
                  <Text style={{ color: colors.textTertiary, fontSize: 12, marginTop: 1 }}>
                    Définissez le nombre de lignes que le titre peut développer
                  </Text>
                </View>
              </View>
              <StepSlider min={1} max={4} value={settings.titleMaxLines} onChange={(v) => proGate('titleMaxLines', v)} colors={colors} />
            </>
          )}

          {/* ── Sous-titre ── */}
          <SectionHeader title="Sous-titre" pro colors={colors} appFont={appFont} />
          <SettingRow
            icon="text-box-outline"
            label="Afficher le sous-titre"
            subtitle="Afficher le sous-titre du favori sous le titre"
            value={settings.showSubtitle}
            onToggle={(v) => proGate('showSubtitle', v)}
            colors={colors}
            appFont={appFont}
            isLast
          />
          {settings.showSubtitle && (
            <>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 8 }}>
                <View style={{ width: 36, height: 36, borderRadius: 10, backgroundColor: colors.surfaceLight, alignItems: 'center', justifyContent: 'center' }}>
                  <MaterialCommunityIcons name="text-short" size={20} color={colors.textSecondary} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ color: colors.textPrimary, fontSize: 15, ...(appFont.regularFamily ? { fontFamily: appFont.regularFamily, fontWeight: 'normal' as const } : { fontWeight: '500' as const }) }}>
                    Lignes maximales
                  </Text>
                  <Text style={{ color: colors.textTertiary, fontSize: 12, marginTop: 1 }}>
                    Définissez le nombre de lignes que le sous-titre peut développer
                  </Text>
                </View>
              </View>
              <StepSlider min={1} max={4} value={settings.subtitleMaxLines} onChange={(v) => proGate('subtitleMaxLines', v)} colors={colors} />
            </>
          )}

          {/* ── Nom du site ── */}
          <SectionHeader title="Nom du site" pro colors={colors} appFont={appFont} />
          <SettingRow
            icon="link-variant"
            label="Afficher le nom du site"
            subtitle="Afficher le nom du site sur chaque favori"
            value={settings.showSiteName}
            onToggle={(v) => proGate('showSiteName', v)}
            colors={colors}
            appFont={appFont}
          />
          <SettingRow
            icon="clock-fast"
            label="Afficher les icônes de temps"
            subtitle="Afficher les icônes de rappel ou d'expiration à côté du nom"
            value={settings.showTimeIcons}
            onToggle={(v) => proGate('showTimeIcons', v)}
            colors={colors}
            appFont={appFont}
          />
          <SettingRow
            icon="pin-outline"
            label="Afficher l'icône d'épinglage"
            subtitle="Afficher une icône d'épingle lorsque le favori est épinglé"
            value={settings.showPinIcon}
            onToggle={(v) => proGate('showPinIcon', v)}
            colors={colors}
            appFont={appFont}
            isLast
          />

          {/* ── Note ── */}
          <SectionHeader title="Note" pro colors={colors} appFont={appFont} />
          <SettingRow
            icon="note-text-outline"
            label="Afficher la note"
            subtitle="Afficher la note du favori sous ses détails"
            value={settings.showNote}
            onToggle={(v) => proGate('showNote', v)}
            colors={colors}
            appFont={appFont}
            isLast
          />
          {settings.showNote && (
            <>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 8 }}>
                <View style={{ width: 36, height: 36, borderRadius: 10, backgroundColor: colors.surfaceLight, alignItems: 'center', justifyContent: 'center' }}>
                  <MaterialCommunityIcons name="text-short" size={20} color={colors.textSecondary} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ color: colors.textPrimary, fontSize: 15, ...(appFont.regularFamily ? { fontFamily: appFont.regularFamily, fontWeight: 'normal' as const } : { fontWeight: '500' as const }) }}>
                    Lignes maximales
                  </Text>
                  <Text style={{ color: colors.textTertiary, fontSize: 12, marginTop: 1 }}>
                    Définissez combien de lignes de la note sont visibles
                  </Text>
                </View>
              </View>
              <StepSlider min={1} max={5} value={settings.noteMaxLines} onChange={(v) => proGate('noteMaxLines', v)} colors={colors} />
            </>
          )}

          {/* ── Reset ── */}
          <Pressable style={styles.resetBtn} onPress={reset}>
            <Text style={styles.resetText}>Réinitialiser tous les paramètres</Text>
          </Pressable>
        </View>

        <View style={{ height: insets.bottom + 20 }} />
      </ScrollView>
    </View>
  );
}
