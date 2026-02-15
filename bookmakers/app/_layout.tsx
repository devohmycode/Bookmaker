import { useEffect, useMemo } from 'react';
import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack, useRouter, type Href } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useShareIntent } from 'expo-share-intent';
import * as Font from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';
import 'react-native-reanimated';

import { BookmarkProvider } from '@/store/BookmarkContext';
import { ThemeContextProvider, useThemeMode, useAppColors } from '@/store/ThemeContext';
import { SubscriptionProvider } from '@/store/SubscriptionContext';
import { BookmarkDisplayProvider } from '@/store/BookmarkDisplayContext';

SplashScreen.preventAutoHideAsync();

export const unstable_settings = {
  anchor: '(tabs)',
};

function ShareIntentHandler() {
  const router = useRouter();
  const { hasShareIntent, shareIntent, resetShareIntent } = useShareIntent({
    debug: __DEV__,
  });

  useEffect(() => {
    if (!hasShareIntent) return;

    // webUrl contains the parsed URL, text contains raw shared text
    const url =
      shareIntent.webUrl ??
      extractUrl(shareIntent.text ?? '');

    if (url) {
      router.push(`/share?url=${encodeURIComponent(url)}` as Href);
      resetShareIntent();
    }
  }, [hasShareIntent, shareIntent]);

  return null;
}

function extractUrl(text: string): string | null {
  const urlMatch = text.match(/https?:\/\/[^\s]+/);
  return urlMatch ? urlMatch[0] : null;
}

function AppInner() {
  const { resolvedTheme } = useThemeMode();
  const colors = useAppColors();

  const navTheme = useMemo(() => {
    const base = resolvedTheme === 'dark' ? DarkTheme : DefaultTheme;
    return {
      ...base,
      colors: {
        ...base.colors,
        background: colors.background,
        card: resolvedTheme === 'dark' ? colors.background : colors.surface,
        border: colors.separator,
        text: colors.textPrimary,
        primary: colors.accent,
      },
    };
  }, [resolvedTheme, colors]);

  return (
    <ThemeProvider value={navTheme}>
      <ShareIntentHandler />
      <Stack>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen
          name="share"
          options={{
            headerShown: false,
            presentation: 'transparentModal',
            animation: 'fade',
          }}
        />
        <Stack.Screen
          name="add-bookmark"
          options={{ headerShown: false, presentation: 'modal' }}
        />
        <Stack.Screen
          name="edit-bookmark"
          options={{ headerShown: false, presentation: 'modal' }}
        />
        <Stack.Screen
          name="collection/[id]"
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="customize-bookmark"
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="paywall"
          options={{ headerShown: false, presentation: 'modal' }}
        />
        <Stack.Screen
          name="customer-center"
          options={{ headerShown: false, presentation: 'modal' }}
        />
      </Stack>
      <StatusBar style={resolvedTheme === 'dark' ? 'light' : 'dark'} />
    </ThemeProvider>
  );
}

// Load fonts using direct require() for maximum reliability
const fontMap = {
  Poppins_400Regular: require('@expo-google-fonts/poppins/400Regular/Poppins_400Regular.ttf'),
  Poppins_700Bold: require('@expo-google-fonts/poppins/700Bold/Poppins_700Bold.ttf'),
  PlayfairDisplay_400Regular: require('@expo-google-fonts/playfair-display/400Regular/PlayfairDisplay_400Regular.ttf'),
  PlayfairDisplay_700Bold: require('@expo-google-fonts/playfair-display/700Bold/PlayfairDisplay_700Bold.ttf'),
  SpaceMono_400Regular: require('@expo-google-fonts/space-mono/400Regular/SpaceMono_400Regular.ttf'),
  SpaceMono_700Bold: require('@expo-google-fonts/space-mono/700Bold/SpaceMono_700Bold.ttf'),
  Nunito_400Regular: require('@expo-google-fonts/nunito/400Regular/Nunito_400Regular.ttf'),
  Nunito_700Bold: require('@expo-google-fonts/nunito/700Bold/Nunito_700Bold.ttf'),
  Lora_400Regular: require('@expo-google-fonts/lora/400Regular/Lora_400Regular.ttf'),
  Lora_700Bold: require('@expo-google-fonts/lora/700Bold/Lora_700Bold.ttf'),
  JetBrainsMono_400Regular: require('@expo-google-fonts/jetbrains-mono/400Regular/JetBrainsMono_400Regular.ttf'),
  JetBrainsMono_700Bold: require('@expo-google-fonts/jetbrains-mono/700Bold/JetBrainsMono_700Bold.ttf'),
  Outfit_400Regular: require('@expo-google-fonts/outfit/400Regular/Outfit_400Regular.ttf'),
  Outfit_700Bold: require('@expo-google-fonts/outfit/700Bold/Outfit_700Bold.ttf'),
};

export default function RootLayout() {
  const [fontsLoaded, fontError] = Font.useFonts(fontMap);

  useEffect(() => {
    if (fontError) {
      console.error('[Fonts] Loading error:', fontError);
    }
    if (fontsLoaded) {
      // Verify each font is actually registered
      const names = Object.keys(fontMap);
      const status = names.map((n) => `${n}: ${Font.isLoaded(n)}`);
      console.log('[Fonts] Status:', status.join(', '));
    }
  }, [fontsLoaded, fontError]);

  useEffect(() => {
    if (fontsLoaded || fontError) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded, fontError]);

  if (!fontsLoaded && !fontError) return null;

  return (
    <SubscriptionProvider>
      <BookmarkProvider>
        <ThemeContextProvider>
          <BookmarkDisplayProvider>
            <AppInner />
          </BookmarkDisplayProvider>
        </ThemeContextProvider>
      </BookmarkProvider>
    </SubscriptionProvider>
  );
}
