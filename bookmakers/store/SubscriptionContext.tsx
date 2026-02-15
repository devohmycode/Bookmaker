import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { Platform } from 'react-native';
import Purchases, {
  LOG_LEVEL,
  type CustomerInfo,
  type PurchasesOffering,
  type PurchasesPackage,
} from 'react-native-purchases';
import { getRevenueCatApiKey, ENTITLEMENT_ID } from '@/lib/revenueCat';

interface SubscriptionContextValue {
  isPro: boolean;
  isLoading: boolean;
  customerInfo: CustomerInfo | null;
  currentOffering: PurchasesOffering | null;
  purchase: (pkg: PurchasesPackage) => Promise<boolean>;
  restore: () => Promise<boolean>;
}

const SubscriptionCtx = createContext<SubscriptionContextValue>({
  isPro: false,
  isLoading: true,
  customerInfo: null,
  currentOffering: null,
  purchase: async () => false,
  restore: async () => false,
});

export function SubscriptionProvider({ children }: { children: React.ReactNode }) {
  const [isPro, setIsPro] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [customerInfo, setCustomerInfo] = useState<CustomerInfo | null>(null);
  const [currentOffering, setCurrentOffering] = useState<PurchasesOffering | null>(null);

  // Derive pro status from customer info
  const updateProStatus = useCallback((info: CustomerInfo) => {
    setCustomerInfo(info);
    setIsPro(typeof info.entitlements.active[ENTITLEMENT_ID] !== 'undefined');
  }, []);

  // Initialize RevenueCat SDK
  useEffect(() => {
    async function init() {
      try {
        if (__DEV__) {
          Purchases.setLogLevel(LOG_LEVEL.DEBUG);
        }

        Purchases.configure({ apiKey: getRevenueCatApiKey() });

        // Fetch initial customer info + offerings in parallel
        const [info, offerings] = await Promise.all([
          Purchases.getCustomerInfo(),
          Purchases.getOfferings(),
        ]);

        updateProStatus(info);

        if (offerings.current) {
          setCurrentOffering(offerings.current);
        }
      } catch (e) {
        console.warn('[RevenueCat] Initialization error:', e);
      } finally {
        setIsLoading(false);
      }
    }

    if (Platform.OS !== 'web') {
      init();
    } else {
      setIsLoading(false);
    }
  }, [updateProStatus]);

  // Listen for customer info changes (external purchases, renewals, etc.)
  useEffect(() => {
    if (Platform.OS === 'web') return;

    // addCustomerInfoUpdateListener persists for the app lifetime.
    // Since SubscriptionProvider wraps the entire app, no cleanup is needed.
    Purchases.addCustomerInfoUpdateListener((info) => {
      updateProStatus(info);
    });
  }, [updateProStatus]);

  // Purchase a package
  const purchase = useCallback(async (pkg: PurchasesPackage): Promise<boolean> => {
    try {
      const { customerInfo: info } = await Purchases.purchasePackage(pkg);
      updateProStatus(info);
      return typeof info.entitlements.active[ENTITLEMENT_ID] !== 'undefined';
    } catch (e: any) {
      if (!e.userCancelled) {
        console.warn('[RevenueCat] Purchase error:', e);
      }
      return false;
    }
  }, [updateProStatus]);

  // Restore previous purchases
  const restore = useCallback(async (): Promise<boolean> => {
    try {
      const info = await Purchases.restorePurchases();
      updateProStatus(info);
      return typeof info.entitlements.active[ENTITLEMENT_ID] !== 'undefined';
    } catch (e) {
      console.warn('[RevenueCat] Restore error:', e);
      return false;
    }
  }, [updateProStatus]);

  return (
    <SubscriptionCtx.Provider
      value={{
        isPro,
        isLoading,
        customerInfo,
        currentOffering,
        purchase,
        restore,
      }}
    >
      {children}
    </SubscriptionCtx.Provider>
  );
}

export function useSubscription() {
  return useContext(SubscriptionCtx);
}

export function useIsPro(): boolean {
  return useContext(SubscriptionCtx).isPro;
}
