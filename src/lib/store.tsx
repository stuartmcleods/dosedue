import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { rescheduleReminders } from './notifications';
import { AppData, DoseLog, Medication, Settings, WeightEntry } from './types';
import { makeDemoData } from './demo';
import { dayKey } from './dates';

// All data lives on the device (no account, no server) for the MVP.
// Swap this file for Supabase/Firebase later without touching the screens.
const KEY = 'dosedue:data:v1';

const EMPTY: AppData = {
  version: 1,
  meds: [],
  logs: [],
  weights: [],
  settings: { weightUnit: 'kg', disclaimerAccepted: false },
};

export const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36);

interface Store {
  ready: boolean;
  data: AppData;
  saveMed: (m: Omit<Medication, 'id' | 'createdAt'> & { id?: string }) => Medication;
  deleteMed: (id: string) => void;
  logDose: (l: Omit<DoseLog, 'id'>) => void;
  deleteLog: (id: string) => void;
  addWeight: (w: Omit<WeightEntry, 'id'>) => void;
  deleteWeight: (id: string) => void;
  updateSettings: (s: Partial<Settings>) => void;
  addFuel: (proteinG: number, waterMl: number) => void;
  loadDemo: () => void;
  resetAll: () => void;
}

const Ctx = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<AppData>(EMPTY);
  const [ready, setReady] = useState(false);
  const first = useRef(true);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((raw) => {
        if (raw) {
          const saved = JSON.parse(raw) as AppData;
          // People who used v0.1 already saw the disclaimer: skip onboarding for them
          if (saved.settings?.disclaimerAccepted && saved.settings.onboarded === undefined) saved.settings.onboarded = true;
          setData({ ...EMPTY, ...saved });
        }
      })
      .finally(() => setReady(true));
  }, []);

  useEffect(() => {
    if (!ready) return;
    if (first.current) {
      first.current = false;
    } else {
      AsyncStorage.setItem(KEY, JSON.stringify(data));
    }
    rescheduleReminders(data).catch(() => {});
  }, [data, ready]);

  const saveMed: Store['saveMed'] = useCallback((m) => {
    const med: Medication = { createdAt: new Date().toISOString(), ...m, id: m.id ?? uid() } as Medication;
    setData((d) => ({
      ...d,
      meds: d.meds.some((x) => x.id === med.id) ? d.meds.map((x) => (x.id === med.id ? { ...x, ...med } : x)) : [...d.meds, med],
    }));
    return med;
  }, []);

  const value = useMemo<Store>(
    () => ({
      ready,
      data,
      saveMed,
      deleteMed: (id) =>
        setData((d) => ({ ...d, meds: d.meds.filter((m) => m.id !== id), logs: d.logs.filter((l) => l.medId !== id) })),
      logDose: (l) =>
        setData((d) => ({
          ...d,
          logs: [...d.logs, { ...l, id: uid() }],
          meds: d.meds.map((m) =>
            m.id === l.medId && typeof m.dosesLeft === 'number' ? { ...m, dosesLeft: Math.max(0, m.dosesLeft - 1) } : m,
          ),
        })),
      deleteLog: (id) => setData((d) => ({ ...d, logs: d.logs.filter((l) => l.id !== id) })),
      addWeight: (w) =>
        setData((d) => ({
          ...d,
          weights: [...d.weights.filter((x) => x.date !== w.date), { ...w, id: uid() }].sort((a, b) =>
            a.date.localeCompare(b.date),
          ),
        })),
      deleteWeight: (id) => setData((d) => ({ ...d, weights: d.weights.filter((w) => w.id !== id) })),
      updateSettings: (s) => setData((d) => ({ ...d, settings: { ...d.settings, ...s } })),
      addFuel: (proteinG, waterMl) =>
        setData((d) => {
          const today = dayKey();
          const fuel = d.fuel ?? [];
          const cur = fuel.find((f) => f.date === today) ?? { date: today, proteinG: 0, waterMl: 0 };
          const next = { ...cur, proteinG: Math.max(0, cur.proteinG + proteinG), waterMl: Math.max(0, cur.waterMl + waterMl) };
          return { ...d, fuel: [...fuel.filter((f) => f.date !== today), next].slice(-120) };
        }),
      loadDemo: () => setData(makeDemoData()),
      resetAll: () => setData({ ...EMPTY }),
    }),
    [data, ready, saveMed],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore(): Store {
  const s = useContext(Ctx);
  if (!s) throw new Error('useStore must be used inside StoreProvider');
  return s;
}
