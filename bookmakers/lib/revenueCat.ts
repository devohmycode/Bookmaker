import { Platform } from 'react-native';

// RevenueCat API keys (per platform)
// Using the same key for both platforms during development.
// Replace with platform-specific keys for production.
const API_KEYS = {
  ios: 'test_zkaLrYZFccgYwCEnResPDJUXxvL',
  android: 'test_zkaLrYZFccgYwCEnResPDJUXxvL',
};

export function getRevenueCatApiKey(): string {
  return Platform.OS === 'ios' ? API_KEYS.ios : API_KEYS.android;
}

// Entitlement identifier configured in RevenueCat dashboard
export const ENTITLEMENT_ID = 'OhMyCode Pro';

// Product identifiers configured in stores + RevenueCat dashboard
export const PRODUCT_IDS = {
  monthly: 'monthly',
  yearly: 'yearly',
  lifetime: 'lifetime',
} as const;
