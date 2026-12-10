// What's free vs Pro. Tweak these to change the paywall without touching screens.
export const FREE_MED_LIMIT = 1;
export const PRO_ENTITLEMENT = 'pro'; // must match the entitlement id in RevenueCat

export const PRO_FEATURES = [
  { title: 'Unlimited medications', body: 'Track your GLP-1, TRT and peptides side by side.' },
  { title: 'Estimated level charts', body: 'See roughly how much is in your system between doses.' },
  { title: 'Export for your prescriber', body: 'Send a clean CSV of doses, sites and weight.' },
  { title: 'Support an independent UK app', body: 'No ads, no data selling. Ever.' },
];

export type ProFeature = 'meds' | 'levels' | 'export';

export const PAYWALL_REASON: Record<ProFeature, string> = {
  meds: `The free plan covers ${FREE_MED_LIMIT} medication. Go Pro to add more.`,
  levels: 'Estimated level charts are part of Pro.',
  export: 'Exporting your log is part of Pro.',
};
