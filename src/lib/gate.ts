import { router } from 'expo-router';
import { FREE_MED_LIMIT, ProFeature } from './plans';

export function openPaywall(reason?: ProFeature) {
  router.push({ pathname: '/paywall', params: reason ? { reason } : {} });
}

/** Opens "add medication", or the paywall once the free limit is reached. */
export function goAddMed(isPro: boolean, activeMeds: number) {
  if (!isPro && activeMeds >= FREE_MED_LIMIT) openPaywall('meds');
  else router.push('/med/edit');
}
