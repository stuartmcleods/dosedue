import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { Platform } from 'react-native';
import { PRO_ENTITLEMENT } from './plans';

// Subscriptions via RevenueCat (handles App Store + Google Play billing).
// Set EXPO_PUBLIC_REVENUECAT_IOS_KEY / EXPO_PUBLIC_REVENUECAT_ANDROID_KEY to go live.
// With no key (web preview, early testing) it runs in "preview mode": fake
// prices, and buying just unlocks Pro on this device so you can test the flow.

export interface Plan {
  id: string;
  period: 'annual' | 'monthly';
  price: string; // e.g. "£29.99"
  perMonth?: string; // e.g. "£2.50"
  trialDays?: number;
  raw?: unknown; // RevenueCat package
}

const API_KEY = Platform.select({
  ios: process.env.EXPO_PUBLIC_REVENUECAT_IOS_KEY,
  android: process.env.EXPO_PUBLIC_REVENUECAT_ANDROID_KEY,
  default: undefined,
});
export const PREVIEW_MODE = !API_KEY;
const MOCK_KEY = 'dosedue:mockPro';

const MOCK_PLANS: Plan[] = [
  { id: 'annual', period: 'annual', price: '£34.99', perMonth: '£2.92', trialDays: 3 },
  { id: 'monthly', period: 'monthly', price: '£7.99' },
];

interface ProState {
  isPro: boolean;
  plans: Plan[];
  purchase: (plan: Plan) => Promise<boolean>;
  restore: () => Promise<boolean>;
}

const Ctx = createContext<ProState | null>(null);

// Loaded lazily so the web preview never pulls in native billing code
const rc = () => require('react-native-purchases').default as typeof import('react-native-purchases').default;

export function ProProvider({ children }: { children: React.ReactNode }) {
  const [isPro, setIsPro] = useState(false);
  const [plans, setPlans] = useState<Plan[]>(PREVIEW_MODE ? MOCK_PLANS : []);

  useEffect(() => {
    if (PREVIEW_MODE) {
      AsyncStorage.getItem(MOCK_KEY).then((v) => setIsPro(v === '1')).catch(() => {});
      return;
    }
    const Purchases = rc();
    Purchases.configure({ apiKey: API_KEY! });
    const onInfo = (info: any) => setIsPro(!!info?.entitlements?.active?.[PRO_ENTITLEMENT]);
    Purchases.addCustomerInfoUpdateListener(onInfo);
    Purchases.getCustomerInfo().then(onInfo).catch(() => {});
    Purchases.getOfferings()
      .then((o) => {
        const pkgs = o.current?.availablePackages ?? [];
        const out: Plan[] = [];
        for (const p of pkgs) {
          const period = p.packageType === 'ANNUAL' ? 'annual' : p.packageType === 'MONTHLY' ? 'monthly' : null;
          if (!period) continue;
          const trial = p.product.introPrice?.price === 0 ? p.product.introPrice.periodNumberOfUnits * (p.product.introPrice.periodUnit === 'WEEK' ? 7 : p.product.introPrice.periodUnit === 'DAY' ? 1 : 30) : undefined;
          out.push({ id: p.identifier, period, price: p.product.priceString, perMonth: p.product.pricePerMonthString ?? undefined, trialDays: trial, raw: p });
        }
        setPlans(out.sort((a) => (a.period === 'annual' ? -1 : 1)));
      })
      .catch(() => {});
    return () => {
      Purchases.removeCustomerInfoUpdateListener(onInfo);
    };
  }, []);

  const value = useMemo<ProState>(
    () => ({
      isPro,
      plans,
      purchase: async (plan) => {
        if (PREVIEW_MODE) {
          await AsyncStorage.setItem(MOCK_KEY, '1').catch(() => {});
          setIsPro(true);
          return true;
        }
        try {
          const { customerInfo } = await rc().purchasePackage(plan.raw as any);
          const ok = !!customerInfo.entitlements.active[PRO_ENTITLEMENT];
          setIsPro(ok);
          return ok;
        } catch (e: any) {
          if (e?.userCancelled) return false;
          throw e;
        }
      },
      restore: async () => {
        if (PREVIEW_MODE) {
          const v = await AsyncStorage.getItem(MOCK_KEY).catch(() => null);
          setIsPro(v === '1');
          return v === '1';
        }
        const info = await rc().restorePurchases();
        const ok = !!info.entitlements.active[PRO_ENTITLEMENT];
        setIsPro(ok);
        return ok;
      },
    }),
    [isPro, plans],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function usePro(): ProState {
  const s = useContext(Ctx);
  if (!s) throw new Error('usePro must be used inside ProProvider');
  return s;
}

/** Turns Pro off again in preview mode, for testing the paywall. */
export async function resetPreviewPro() {
  await AsyncStorage.removeItem(MOCK_KEY).catch(() => {});
}
