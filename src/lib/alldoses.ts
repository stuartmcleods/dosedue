import { useEffect, useState } from 'react';
import { formatDose } from './schedule';
import { Medication } from './types';

// Prices come from AllDoses (alldoses.com), our sister site listing
// registered UK pharmacies and clinics only. Its JSON API allows any origin.
export const ALLDOSES_URL = 'https://alldoses.com';

// DoseDue medication name -> AllDoses product id + page slug
const PRODUCTS: Record<string, { id: string; slug: string }> = {
  Mounjaro: { id: 'mounjaro', slug: 'mounjaro-price' },
  'Wegovy pen': { id: 'wegovy', slug: 'wegovy-price' },
  'Wegovy pill': { id: 'wegovy-pill', slug: 'wegovy-pill-price' },
  Foundayo: { id: 'foundayo', slug: 'foundayo-price' },
};
const TRT_FORMS: Record<string, string> = { injection: 'injection', topical: 'gel', tablet: 'oral' };

function match(med: Medication): { id: string; slug: string; strength?: string } | null {
  if (med.category === 'trt') return { id: 'trt', slug: 'trt-price', strength: TRT_FORMS[med.form] };
  const p = PRODUCTS[med.name];
  if (!p) return null;
  return { ...p, strength: med.unit === 'mg' ? `${formatDose(med.dose)}mg` : undefined };
}

/** Link to the right AllDoses page for this medication (or the home page). */
export function allDosesLink(med?: Medication): string {
  const utm = 'utm_source=dosedue&utm_medium=app';
  const m = med && match(med);
  if (!m) return `${ALLDOSES_URL}/uk?${utm}`;
  const strengthPage = m.id !== 'trt' && m.strength ? `/${m.strength}` : '';
  return `${ALLDOSES_URL}/uk/${m.slug}${strengthPage}?${utm}`;
}

export interface CheapestPrice {
  price: number;
  provider: string;
  count: number;
  checkedAt: string;
}

const cache = new Map<string, CheapestPrice | null>();

async function fetchCheapest(med: Medication): Promise<CheapestPrice | null> {
  const m = match(med);
  if (!m) return null;
  const key = `${m.id}:${m.strength ?? ''}`;
  if (cache.has(key)) return cache.get(key)!;
  const q = new URLSearchParams({ country: 'uk', product: m.id });
  if (m.strength) q.set('strength', m.strength);
  const [pricesRes, providersRes] = await Promise.all([
    fetch(`${ALLDOSES_URL}/api/v1/prices?${q}`),
    fetch(`${ALLDOSES_URL}/api/v1/providers?country=uk`),
  ]);
  if (!pricesRes.ok) return null;
  const { prices } = (await pricesRes.json()) as { prices: { provider: string; price: number; status?: string; checkedAt: string }[] };
  const names = new Map<string, string>();
  if (providersRes.ok) {
    const pj = (await providersRes.json()) as { providers?: { id: string; name: string }[] };
    for (const p of pj.providers ?? []) names.set(p.id, p.name);
  }
  const live = prices.filter((p) => typeof p.price === 'number' && p.status !== 'out-of-stock');
  if (!live.length) return null;
  const best = live.reduce((a, b) => (b.price < a.price ? b : a));
  const out = { price: best.price, provider: names.get(best.provider) ?? best.provider, count: live.length, checkedAt: best.checkedAt };
  cache.set(key, out);
  return out;
}

/** Cheapest current price for a medication, or null if unknown/offline. */
export function useCheapestPrice(med?: Medication): CheapestPrice | null {
  const [price, setPrice] = useState<CheapestPrice | null>(null);
  const key = med ? `${med.name}:${med.dose}:${med.form}` : '';
  useEffect(() => {
    let live = true;
    setPrice(null);
    if (med) fetchCheapest(med).then((p) => live && setPrice(p)).catch(() => {});
    return () => {
      live = false;
    };
  }, [key]);
  return price;
}
