import { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { useColorScheme } from 'react-native';
import { useMaterial3Theme } from '@pchmn/expo-material3-theme';
import * as db from '@/lib/database';
import {
  AppColorsDark,
  AppColorsLight,
  mapM3ToAppColors,
  applyColorScheme,
  DEFAULT_COLOR_SCHEME,
  COLOR_SCHEMES,
  DEFAULT_FONT_ID,
  FONT_PRESETS,
  getFontFamily,
  getFontFamilyBold,
  COLLECTION_STYLES,
  DEFAULT_COLLECTION_STYLE,
  BROWSER_PREFERENCES,
  DEFAULT_BROWSER_PREFERENCE,
  START_PAGES,
  DEFAULT_START_PAGE,
  type AppColorScheme,
  type CollectionStyle,
  type BrowserPreference,
  type StartPage,
} from '@/constants/theme';

export type ThemeMode = 'light' | 'dark' | 'system';

interface ThemeContextValue {
  themeMode: ThemeMode;
  resolvedTheme: 'light' | 'dark';
  setThemeMode: (mode: ThemeMode) => Promise<void>;
  dynamicThemeEnabled: boolean;
  setDynamicThemeEnabled: (enabled: boolean) => Promise<void>;
  colorSchemeId: string;
  setColorSchemeId: (id: string) => Promise<void>;
  fontId: string;
  setFontId: (id: string) => Promise<void>;
  fontFamily: string | undefined;
  fontFamilyBold: string | undefined;
  collectionStyle: CollectionStyle;
  setCollectionStyle: (style: CollectionStyle) => Promise<void>;
  browserPreference: BrowserPreference;
  setBrowserPreference: (pref: BrowserPreference) => Promise<void>;
  startPage: StartPage;
  setStartPage: (page: StartPage) => Promise<void>;
  appColors: AppColorScheme;
  isLoading: boolean;
}

const ThemeCtx = createContext<ThemeContextValue>({
  themeMode: 'system',
  resolvedTheme: 'dark',
  setThemeMode: async () => {},
  dynamicThemeEnabled: false,
  setDynamicThemeEnabled: async () => {},
  colorSchemeId: DEFAULT_COLOR_SCHEME,
  setColorSchemeId: async () => {},
  fontId: DEFAULT_FONT_ID,
  setFontId: async () => {},
  fontFamily: undefined,
  fontFamilyBold: undefined,
  collectionStyle: DEFAULT_COLLECTION_STYLE,
  setCollectionStyle: async () => {},
  browserPreference: DEFAULT_BROWSER_PREFERENCE,
  setBrowserPreference: async () => {},
  startPage: DEFAULT_START_PAGE,
  setStartPage: async () => {},
  appColors: AppColorsDark,
  isLoading: true,
});

export function ThemeContextProvider({ children }: { children: React.ReactNode }) {
  const systemScheme = useColorScheme();
  const [themeMode, setThemeModeState] = useState<ThemeMode>('system');
  const [dynamicThemeEnabled, setDynamicState] = useState(false);
  const [colorSchemeId, setColorSchemeState] = useState(DEFAULT_COLOR_SCHEME);
  const [fontId, setFontState] = useState(DEFAULT_FONT_ID);
  const [collectionStyle, setCollectionStyleState] = useState<CollectionStyle>(DEFAULT_COLLECTION_STYLE);
  const [browserPreference, setBrowserPrefState] = useState<BrowserPreference>(DEFAULT_BROWSER_PREFERENCE);
  const [startPage, setStartPageState] = useState<StartPage>(DEFAULT_START_PAGE);
  const [isLoading, setIsLoading] = useState(true);

  const { theme: m3Theme } = useMaterial3Theme({ fallbackSourceColor: '#2BBAA0' });

  useEffect(() => {
    (async () => {
      const [savedTheme, savedDynamic, savedScheme, savedFont, savedColStyle, savedBrowser, savedStartPage] = await Promise.all([
        db.getSetting('themeMode'),
        db.getSetting('dynamicTheme'),
        db.getSetting('colorScheme'),
        db.getSetting('fontId'),
        db.getSetting('collectionStyle'),
        db.getSetting('browserPreference'),
        db.getSetting('startPage'),
      ]);
      if (savedTheme === 'light' || savedTheme === 'dark' || savedTheme === 'system') {
        setThemeModeState(savedTheme);
      }
      if (savedDynamic !== null) {
        setDynamicState(savedDynamic === 'true');
      }
      if (savedScheme && COLOR_SCHEMES.some((s) => s.id === savedScheme)) {
        setColorSchemeState(savedScheme);
      }
      if (savedFont && FONT_PRESETS.some((f) => f.id === savedFont)) {
        setFontState(savedFont);
      }
      if (savedColStyle && COLLECTION_STYLES.some((s) => s.id === savedColStyle)) {
        setCollectionStyleState(savedColStyle as CollectionStyle);
      }
      if (savedBrowser && BROWSER_PREFERENCES.some((b) => b.id === savedBrowser)) {
        setBrowserPrefState(savedBrowser as BrowserPreference);
      }
      if (savedStartPage && START_PAGES.some((p) => p.id === savedStartPage)) {
        setStartPageState(savedStartPage as StartPage);
      }
      setIsLoading(false);
    })();
  }, []);

  const setThemeMode = useCallback(async (mode: ThemeMode) => {
    setThemeModeState(mode);
    await db.setSetting('themeMode', mode);
  }, []);

  const setDynamicThemeEnabled = useCallback(async (enabled: boolean) => {
    setDynamicState(enabled);
    await db.setSetting('dynamicTheme', String(enabled));
  }, []);

  const setColorSchemeId = useCallback(async (id: string) => {
    setColorSchemeState(id);
    await db.setSetting('colorScheme', id);
  }, []);

  const setFontId = useCallback(async (id: string) => {
    setFontState(id);
    await db.setSetting('fontId', id);
  }, []);

  const setCollectionStyle = useCallback(async (style: CollectionStyle) => {
    setCollectionStyleState(style);
    await db.setSetting('collectionStyle', style);
  }, []);

  const setBrowserPreference = useCallback(async (pref: BrowserPreference) => {
    setBrowserPrefState(pref);
    await db.setSetting('browserPreference', pref);
  }, []);

  const setStartPage = useCallback(async (page: StartPage) => {
    setStartPageState(page);
    await db.setSetting('startPage', page);
  }, []);

  const fontFamily = useMemo(() => getFontFamily(fontId), [fontId]);
  const fontFamilyBold = useMemo(() => getFontFamilyBold(fontId), [fontId]);

  const resolvedTheme: 'light' | 'dark' =
    themeMode === 'system' ? (systemScheme ?? 'dark') : themeMode;

  const appColors = useMemo(() => {
    const base = resolvedTheme === 'dark' ? AppColorsDark : AppColorsLight;

    // Dynamic theme (Material 3 wallpaper colors) takes priority
    if (dynamicThemeEnabled) {
      const m3Palette = resolvedTheme === 'dark' ? m3Theme.dark : m3Theme.light;
      return mapM3ToAppColors(m3Palette as unknown as Record<string, string>, base);
    }

    // Otherwise apply static color scheme
    return applyColorScheme(base, colorSchemeId);
  }, [resolvedTheme, dynamicThemeEnabled, m3Theme, colorSchemeId]);

  return (
    <ThemeCtx.Provider
      value={{
        themeMode,
        resolvedTheme,
        setThemeMode,
        dynamicThemeEnabled,
        setDynamicThemeEnabled,
        colorSchemeId,
        setColorSchemeId,
        fontId,
        setFontId,
        fontFamily,
        fontFamilyBold,
        collectionStyle,
        setCollectionStyle,
        browserPreference,
        setBrowserPreference,
        startPage,
        setStartPage,
        appColors,
        isLoading,
      }}
    >
      {children}
    </ThemeCtx.Provider>
  );
}

export function useThemeMode() {
  return useContext(ThemeCtx);
}

export function useAppColors(): AppColorScheme {
  const { appColors } = useContext(ThemeCtx);
  return appColors;
}

/**
 * Returns font style properties to spread into StyleSheet definitions.
 * When a custom font is active, fontWeight is forced to 'normal'
 * because the weight is baked into the font file itself (e.g. Poppins_700Bold).
 *
 * Usage inside useMemo / StyleSheet.create:
 *   title: { fontSize: 20, fontWeight: '700', ...appFont.bold }
 *
 * The spread MUST come last so fontFamily + fontWeight override any earlier values.
 */
export function useCollectionStyle() {
  const { collectionStyle, setCollectionStyle } = useContext(ThemeCtx);
  return { collectionStyle, setCollectionStyle };
}

export function useBrowserPreference() {
  const { browserPreference, setBrowserPreference } = useContext(ThemeCtx);
  return { browserPreference, setBrowserPreference };
}

export function useStartPage() {
  const { startPage, setStartPage } = useContext(ThemeCtx);
  return { startPage, setStartPage };
}

export function useAppFont() {
  const { fontFamily, fontFamilyBold } = useContext(ThemeCtx);
  return useMemo(() => ({
    regular: fontFamily
      ? { fontFamily, fontWeight: 'normal' as const }
      : {} as Record<string, never>,
    bold: fontFamilyBold
      ? { fontFamily: fontFamilyBold, fontWeight: 'normal' as const }
      : {} as Record<string, never>,
    /** Raw fontFamily strings (useful for font picker previews) */
    regularFamily: fontFamily,
    boldFamily: fontFamilyBold,
  }), [fontFamily, fontFamilyBold]);
}
