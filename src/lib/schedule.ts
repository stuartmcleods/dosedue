import { addDays, daysBetween, parseDay, startOfDay, weekdayShort, withTime } from './dates';
import { DoseLog, Medication, Schedule, Site } from './types';

export type DueStatus = 'overdue' | 'due' | 'done' | 'upcoming';

export interface DueInfo {
  med: Medication;
  status: DueStatus;
  dueAt: Date; // next due date/time
  daysUntil: number; // negative when overdue
  lastLog?: DoseLog;
}

export function logsFor(medId: string, logs: DoseLog[]): DoseLog[] {
  return logs
    .filter((l) => l.medId === medId)
    .sort((a, b) => b.takenAt.localeCompare(a.takenAt));
}

/** The next calendar day a dose is due, ignoring time of day. */
export function nextDueDay(med: Medication, lastLog: DoseLog | undefined, now = new Date()): Date {
  const today = startOfDay(now);
  const start = parseDay(med.startDate);
  const lastDay = lastLog ? startOfDay(new Date(lastLog.takenAt)) : undefined;
  const s = med.schedule;

  if (s.type === 'daily') {
    if (lastDay && daysBetween(lastDay, today) === 0) return addDays(today, 1);
    return start > today ? start : today;
  }

  if (s.type === 'interval') {
    if (!lastDay) return start;
    return addDays(lastDay, Math.max(1, s.days));
  }

  // weekdays: first scheduled weekday after the last dose (or from the start date)
  const days = s.days.length ? s.days : [1];
  let cursor = lastDay ? addDays(lastDay, 1) : start;
  for (let i = 0; i < 14; i++) {
    if (days.includes(cursor.getDay())) return cursor;
    cursor = addDays(cursor, 1);
  }
  return cursor;
}

export function dueInfo(med: Medication, logs: DoseLog[], now = new Date()): DueInfo {
  const lastLog = logsFor(med.id, logs)[0];
  const day = nextDueDay(med, lastLog, now);
  const dueAt = withTime(day, med.time);
  const daysUntil = daysBetween(now, day);
  const loggedToday = lastLog && daysBetween(new Date(lastLog.takenAt), now) === 0;

  let status: DueStatus;
  if (daysUntil < 0) status = 'overdue';
  else if (daysUntil === 0) status = now > dueAt ? 'overdue' : 'due';
  else status = loggedToday ? 'done' : 'upcoming';
  // Late on the same day is shown as "due" rather than a scary "overdue"
  if (status === 'overdue' && daysUntil === 0) status = 'due';

  return { med, status, dueAt, daysUntil, lastLog };
}

/** The next few due times, used to schedule local reminders. */
export function upcomingDueTimes(med: Medication, logs: DoseLog[], count = 3, now = new Date()): Date[] {
  const out: Date[] = [];
  let last = logsFor(med.id, logs)[0];
  let cursorNow = now;
  for (let i = 0; i < count * 3 && out.length < count; i++) {
    const day = nextDueDay(med, last, cursorNow);
    const at = withTime(day, med.time);
    if (at > now) out.push(at);
    // pretend this dose was taken on time and find the next one
    last = { id: 'sim', medId: med.id, takenAt: at.toISOString(), dose: med.dose, unit: med.unit };
    cursorNow = at;
  }
  return out;
}

export function scheduleLabel(s: Schedule): string {
  if (s.type === 'daily') return 'Every day';
  if (s.type === 'interval') {
    if (s.days === 7) return 'Once a week';
    if (s.days === 14) return 'Every 2 weeks';
    if (s.days % 7 === 0) return `Every ${s.days / 7} weeks`;
    return `Every ${s.days} days`;
  }
  return s.days
    .slice()
    .sort()
    .map(weekdayShort)
    .join(', ');
}

export const SITES: Site[] = ['Stomach L', 'Stomach R', 'Thigh L', 'Thigh R', 'Arm L', 'Arm R', 'Glute L', 'Glute R'];

/** Suggest the injection site used least recently, to help rotation. */
export function suggestSite(medId: string, logs: DoseLog[]): Site {
  const used = logsFor(medId, logs).filter((l) => l.site);
  const lastUse = new Map<Site, string>();
  for (const l of used) if (l.site && !lastUse.has(l.site)) lastUse.set(l.site, l.takenAt);
  // Rotate within the sites this person actually uses (e.g. only glutes for TRT);
  // before there's a pattern, rotate around the stomach and thighs.
  const pool = lastUse.size >= 2 ? [...lastUse.keys()] : SITES.slice(0, 4);
  const never = pool.find((s) => !lastUse.has(s));
  if (never) return never;
  return pool.sort((a, b) => (lastUse.get(a) ?? '').localeCompare(lastUse.get(b) ?? ''))[0];
}

/**
 * Rough estimate of the amount of drug still in the body using first-order
 * elimination (each dose halves every half-life). Illustrative only.
 */
export function estimatedLevel(med: Medication, logs: DoseLog[], at: Date): number {
  if (!med.halfLifeHours) return 0;
  let total = 0;
  for (const l of logs) {
    if (l.medId !== med.id) continue;
    const hours = (at.getTime() - new Date(l.takenAt).getTime()) / 3600000;
    if (hours < 0) continue;
    total += l.dose * Math.pow(0.5, hours / med.halfLifeHours);
  }
  return total;
}

export function formatDose(n: number): string {
  return Number.isInteger(n) ? String(n) : String(Math.round(n * 1000) / 1000);
}
