import { daysBetween } from './dates';
import { dueInfo, logsFor } from './schedule';
import { AppData, Medication, Schedule } from './types';

/** Longest normal gap between doses, in days, for a schedule. */
function expectedGap(s: Schedule): number {
  if (s.type === 'daily') return 1;
  if (s.type === 'interval') return Math.max(1, s.days);
  const days = [...s.days].sort();
  if (days.length <= 1) return 7;
  let max = 0;
  for (let i = 0; i < days.length; i++) {
    const next = i === days.length - 1 ? days[0] + 7 : days[i + 1];
    max = Math.max(max, next - days[i]);
  }
  return max;
}

/**
 * On-time streak for one medication: doses in a row (newest first) taken no
 * more than a day later than the schedule allows. An overdue dose resets it.
 */
export function medStreak(med: Medication, data: AppData, now = new Date()): number {
  if (dueInfo(med, data.logs, now).status === 'overdue') return 0;
  const logs = logsFor(med.id, data.logs);
  if (!logs.length) return 0;
  const gap = expectedGap(med.schedule) + 1;
  let n = 1;
  for (let i = 1; i < logs.length; i++) {
    if (daysBetween(new Date(logs[i].takenAt), new Date(logs[i - 1].takenAt)) <= gap) n++;
    else break;
  }
  return n;
}

export interface Milestone {
  key: string;
  title: string;
  body: string;
  done: boolean;
}

export function milestones(data: AppData): Milestone[] {
  const doses = data.logs.length;
  const w = data.weights;
  const lostKg = w.length > 1 ? w[0].kg - w[w.length - 1].kg : 0;
  const lostPct = w.length > 1 ? (lostKg / w[0].kg) * 100 : 0;
  const firstLog = data.logs.reduce<string | null>((a, l) => (!a || l.takenAt < a ? l.takenAt : a), null);
  const daysIn = firstLog ? daysBetween(new Date(firstLog), new Date()) : 0;
  const best = Math.max(0, ...data.meds.map((m) => medStreak(m, data)));
  return [
    { key: 'first', title: 'First dose logged', body: 'The hardest one', done: doses >= 1 },
    { key: 'ten', title: '10 doses', body: 'Building the habit', done: doses >= 10 },
    { key: 'streak5', title: '5 on time in a row', body: 'Consistency pays off', done: best >= 5 },
    { key: 'month', title: '30 days in', body: 'A month of tracking', done: daysIn >= 30 },
    { key: 'kg5', title: 'First 5 kg', body: 'Down from your start', done: lostKg >= 5 },
    { key: 'pct5', title: '5% lighter', body: 'Of your starting weight', done: lostPct >= 5 },
    { key: 'pct10', title: '10% lighter', body: 'A big milestone', done: lostPct >= 10 },
    { key: 'fifty', title: '50 doses', body: 'Seasoned tracker', done: doses >= 50 },
  ];
}
