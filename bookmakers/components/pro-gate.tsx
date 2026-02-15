import React from 'react';
import { useIsPro } from '@/store/SubscriptionContext';

interface ProGateProps {
  children: React.ReactNode;
  fallback?: React.ReactNode;
}

/**
 * Renders children only if the user has an active Pro subscription.
 * Otherwise renders the fallback (or nothing).
 *
 * Usage:
 *   <ProGate fallback={<UpgradeBanner />}>
 *     <PremiumFeature />
 *   </ProGate>
 */
export function ProGate({ children, fallback = null }: ProGateProps) {
  const isPro = useIsPro();
  return <>{isPro ? children : fallback}</>;
}
