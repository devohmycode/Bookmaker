import { Platform } from 'react-native';

export const Colors = {
  light: {
    text: '#11181C',
    background: '#fff',
    tint: '#0a7ea4',
    icon: '#687076',
    tabIconDefault: '#687076',
    tabIconSelected: '#0a7ea4',
  },
  dark: {
    text: '#ECEDEE',
    background: '#000000',
    tint: '#fff',
    icon: '#9BA1A6',
    tabIconDefault: '#666666',
    tabIconSelected: '#FFFFFF',
  },
};

export type AppColorScheme = typeof AppColorsDark;

export const AppColorsDark = {
  background: '#000000',
  surface: '#1C1C1E',
  surfaceLight: '#2C2C2E',
  surfaceElevated: '#3A3A3C',
  cardWhite: '#FFFFFF',
  textPrimary: '#FFFFFF',
  textSecondary: '#A0A0A0',
  textTertiary: '#666666',
  textDark: '#11181C',
  textMuted: '#6B7280',
  accent: '#2BBAA0',
  accentLight: '#34D1B2',
  sourceBlue: '#5BC0EB',
  progressBlue: '#4A90D9',
  progressYellow: '#F5C518',
  progressTeal: '#2BBAA0',
  danger: '#FF453A',
  tagBg: '#2C2C2E',
  tagBorder: '#3A3A3C',
  tabBarBg: '#0A0A0A',
  tabPillBg: '#2C2C2E',
  fabBg: '#D0D0D0',
  fabIcon: '#333333',
  separator: '#1C1C1E',
  proBadge: '#2BBAA0',
};

export const AppColorsLight: AppColorScheme = {
  background: '#F2F2F7',
  surface: '#FFFFFF',
  surfaceLight: '#F2F2F7',
  surfaceElevated: '#E5E5EA',
  cardWhite: '#FFFFFF',
  textPrimary: '#000000',
  textSecondary: '#6B7280',
  textTertiary: '#9CA3AF',
  textDark: '#11181C',
  textMuted: '#9CA3AF',
  accent: '#2BBAA0',
  accentLight: '#34D1B2',
  sourceBlue: '#3B82F6',
  progressBlue: '#4A90D9',
  progressYellow: '#F5C518',
  progressTeal: '#2BBAA0',
  danger: '#FF3B30',
  tagBg: '#F2F2F7',
  tagBorder: '#E5E5EA',
  tabBarBg: '#FFFFFF',
  tabPillBg: '#E5E5EA',
  fabBg: '#333333',
  fabIcon: '#FFFFFF',
  separator: '#E5E5EA',
  proBadge: '#2BBAA0',
};

// Default export kept for backward compat during migration
export const AppColors = AppColorsDark;

// ── Color Schemes ──

export interface ColorSchemePreset {
  id: string;
  label: string;
  accent: string;
  accentLight: string;
}

export const COLOR_SCHEMES: ColorSchemePreset[] = [
  { id: 'teal',   label: 'Émeraude',  accent: '#2BBAA0', accentLight: '#34D1B2' },
  { id: 'blue',   label: 'Océan',     accent: '#3B82F6', accentLight: '#60A5FA' },
  { id: 'purple', label: 'Lavande',   accent: '#8B5CF6', accentLight: '#A78BFA' },
  { id: 'rose',   label: 'Rosé',      accent: '#F43F5E', accentLight: '#FB7185' },
  { id: 'orange', label: 'Ambre',     accent: '#F59E0B', accentLight: '#FBBF24' },
  { id: 'green',  label: 'Forêt',     accent: '#22C55E', accentLight: '#4ADE80' },
  { id: 'indigo', label: 'Indigo',    accent: '#6366F1', accentLight: '#818CF8' },
  { id: 'pink',   label: 'Fuchsia',   accent: '#EC4899', accentLight: '#F472B6' },
];

export const DEFAULT_COLOR_SCHEME = 'teal';

export function applyColorScheme(
  base: AppColorScheme,
  schemeId: string,
): AppColorScheme {
  const preset = COLOR_SCHEMES.find((s) => s.id === schemeId);
  if (!preset) return base;
  return {
    ...base,
    accent: preset.accent,
    accentLight: preset.accentLight,
    progressTeal: preset.accent,
    proBadge: preset.accent,
  };
}

/**
 * Maps Material 3 color tokens to our AppColorScheme.
 * Tokens not listed keep their static value from the base palette.
 */
export function mapM3ToAppColors(
  m3: Record<string, string>,
  base: AppColorScheme
): AppColorScheme {
  return {
    ...base,
    background: m3.background,
    surface: m3.surfaceContainerLow,
    surfaceLight: m3.surfaceContainer,
    surfaceElevated: m3.surfaceContainerHigh,
    accent: m3.primary,
    accentLight: m3.primaryContainer,
    textPrimary: m3.onBackground,
    textSecondary: m3.onSurfaceVariant,
    textTertiary: m3.outline,
    textMuted: m3.onSurfaceVariant,
    danger: m3.error,
    tabPillBg: m3.secondaryContainer,
    fabBg: m3.primaryContainer,
    fabIcon: m3.onPrimaryContainer,
    separator: m3.outlineVariant,
    tagBg: m3.surfaceContainerHigh,
    tagBorder: m3.outlineVariant,
    tabBarBg: m3.surfaceContainerLowest ?? m3.background,
    proBadge: m3.primary,
    progressTeal: m3.primary,
  };
}

// ── Font Presets ──

export interface FontPreset {
  id: string;
  label: string;
  sample: string;
  regular: string | undefined;
  bold: string | undefined;
}

export const FONT_PRESETS: FontPreset[] = [
  {
    id: 'system',
    label: 'Système',
    sample: 'Police par défaut',
    regular: undefined,
    bold: undefined,
  },
  {
    id: 'poppins',
    label: 'Poppins',
    sample: 'Géométrique & moderne',
    regular: 'Poppins_400Regular',
    bold: 'Poppins_700Bold',
  },
  {
    id: 'outfit',
    label: 'Outfit',
    sample: 'Arrondi & épuré',
    regular: 'Outfit_400Regular',
    bold: 'Outfit_700Bold',
  },
  {
    id: 'nunito',
    label: 'Nunito',
    sample: 'Doux & arrondi',
    regular: 'Nunito_400Regular',
    bold: 'Nunito_700Bold',
  },
  {
    id: 'playfair',
    label: 'Playfair Display',
    sample: 'Élégant & éditorial',
    regular: 'PlayfairDisplay_400Regular',
    bold: 'PlayfairDisplay_700Bold',
  },
  {
    id: 'lora',
    label: 'Lora',
    sample: 'Classique & lisible',
    regular: 'Lora_400Regular',
    bold: 'Lora_700Bold',
  },
  {
    id: 'spacemono',
    label: 'Space Mono',
    sample: 'Monospace futuriste',
    regular: 'SpaceMono_400Regular',
    bold: 'SpaceMono_700Bold',
  },
  {
    id: 'jetbrains',
    label: 'JetBrains Mono',
    sample: 'Code & technique',
    regular: 'JetBrainsMono_400Regular',
    bold: 'JetBrainsMono_700Bold',
  },
];

export const DEFAULT_FONT_ID = 'system';

// ── Collection Styles ──

export type CollectionStyle = 'large' | 'small' | 'none';
export const DEFAULT_COLLECTION_STYLE: CollectionStyle = 'large';
export const COLLECTION_STYLES = [
  { id: 'large' as const, label: 'Grande vignette', icon: 'view-dashboard-outline' },
  { id: 'small' as const, label: 'Petite vignette', icon: 'view-grid-outline' },
  { id: 'none' as const, label: 'Sans vignette', icon: 'format-list-bulleted' },
];

// ── Browser Preference ──

export type BrowserPreference = 'in-app' | 'external';
export const DEFAULT_BROWSER_PREFERENCE: BrowserPreference = 'in-app';
export const BROWSER_PREFERENCES = [
  { id: 'in-app' as const, label: 'Navigateur intégré', icon: 'application-outline' },
  { id: 'external' as const, label: 'Navigateur externe', icon: 'open-in-new' },
];

// ── Start Page ──

export type StartPage = 'index' | 'explore' | 'settings';
export const DEFAULT_START_PAGE: StartPage = 'index';
export const START_PAGES = [
  { id: 'index' as const, label: 'Accueil', icon: 'view-grid-outline' },
  { id: 'explore' as const, label: 'Collections', icon: 'circle-outline' },
  { id: 'settings' as const, label: 'Paramètres', icon: 'lock-outline' },
];

export function getFontFamily(fontId: string): string | undefined {
  return FONT_PRESETS.find((f) => f.id === fontId)?.regular;
}

export function getFontFamilyBold(fontId: string): string | undefined {
  return FONT_PRESETS.find((f) => f.id === fontId)?.bold;
}

export const Fonts = Platform.select({
  ios: {
    sans: 'system-ui',
    serif: 'ui-serif',
    rounded: 'ui-rounded',
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    serif: "Georgia, 'Times New Roman', serif",
    rounded: "'SF Pro Rounded', 'Hiragino Maru Gothic ProN', Meiryo, 'MS PGothic', sans-serif",
    mono: "SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
  },
});
