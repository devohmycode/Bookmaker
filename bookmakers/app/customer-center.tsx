import { useEffect } from 'react';
import { View, StyleSheet, Text, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import RevenueCatUI from 'react-native-purchases-ui';
import { useAppColors } from '@/store/ThemeContext';

export default function CustomerCenterScreen() {
  const router = useRouter();
  const colors = useAppColors();

  useEffect(() => {
    async function show() {
      try {
        await RevenueCatUI.presentCustomerCenter({
          callbacks: {
            onRestoreCompleted: () => {
              // Handled automatically by SubscriptionContext listener
            },
          },
        });
      } catch (e) {
        console.warn('[CustomerCenter] Error:', e);
      } finally {
        router.back();
      }
    }

    show();
  }, [router]);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Pressable style={styles.close} onPress={() => router.back()}>
        <Text style={[styles.closeText, { color: colors.accent }]}>Fermer</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  close: {
    padding: 16,
  },
  closeText: {
    fontSize: 16,
    fontWeight: '600',
  },
});
