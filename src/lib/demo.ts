import { addDays, dayKey, startOfDay } from './dates';
import { AppData, DoseLog, Medication, Site, WeightEntry } from './types';

// Sample data so the app looks alive in previews and screenshots.
export function makeDemoData(): AppData {
  const now = new Date();
  const today = startOfDay(now);
  const start = addDays(today, -55);
  const mounjaro: Medication = {
    id: 'demo-mj', name: 'Mounjaro', compound: 'tirzepatide', category: 'glp1-injection', form: 'injection',
    dose: 7.5, unit: 'mg', schedule: { type: 'interval', days: 7 }, time: '09:00', startDate: dayKey(start),
    halfLifeHours: 120, dosesLeft: 2, supplier: 'Online pharmacy', reminders: true, createdAt: start.toISOString(),
  };
  const testo: Medication = {
    id: 'demo-trt', name: 'Testosterone cypionate', compound: 'testosterone cypionate', category: 'trt', form: 'injection',
    dose: 62.5, unit: 'mg', schedule: { type: 'weekdays', days: [1, 4] }, time: '08:00', startDate: dayKey(start),
    halfLifeHours: 192, concentrationMgPerMl: 250, dosesLeft: 14, reminders: true, createdAt: start.toISOString(),
  };
  const sites: Site[] = ['Stomach L', 'Stomach R', 'Thigh L', 'Thigh R'];
  const logs: DoseLog[] = [];
  // Weekly Mounjaro: 2.5mg x4, 5mg x3, then 7.5mg; last jab 6 days ago so one is due tomorrow
  for (let w = 0; w < 8; w++) {
    const d = addDays(today, -6 - (7 * (7 - w)));
    d.setHours(9, 10);
    const dose = w < 4 ? 2.5 : w < 7 ? 5 : 7.5;
    logs.push({ id: `mj${w}`, medId: mounjaro.id, takenAt: d.toISOString(), dose, unit: 'mg', site: sites[w % 4],
      sideEffects: w === 4 ? ['Nausea'] : w === 0 ? ['Reduced appetite'] : undefined });
  }
  // TRT Mon/Thu
  for (let i = 55; i > 0; i--) {
    const d = addDays(today, -i);
    if (d.getDay() === 1 || d.getDay() === 4) {
      d.setHours(8, 5);
      logs.push({ id: `t${i}`, medId: testo.id, takenAt: d.toISOString(), dose: 62.5, unit: 'mg', site: i % 2 ? 'Glute L' : 'Glute R' });
    }
  }
  const weights: WeightEntry[] = [];
  let kg = 104.2;
  for (let i = 56; i >= 0; i -= 4) {
    weights.push({ id: `w${i}`, date: dayKey(addDays(today, -i)), kg: Math.round(kg * 10) / 10 });
    kg -= 0.55 + ((i * 7) % 5) / 10;
  }
  return {
    version: 1,
    meds: [mounjaro, testo],
    logs,
    weights,
    fuel: [{ date: dayKey(today), proteinG: 65, waterMl: 1250 }],
    settings: { weightUnit: 'kg', goalKg: 88, disclaimerAccepted: true, onboarded: true },
  };
}
