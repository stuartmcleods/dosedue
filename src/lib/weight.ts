import { Settings } from './types';

export function formatWeight(kg: number, unit: Settings['weightUnit']): string {
  if (unit === 'kg') return `${kg.toFixed(1)} kg`;
  const lb = kg * 2.20462;
  if (unit === 'lb') return `${lb.toFixed(1)} lb`;
  const st = Math.floor(lb / 14);
  return `${st} st ${Math.round(lb - st * 14)} lb`;
}

export function formatDelta(kg: number, unit: Settings['weightUnit']): string {
  const sign = kg > 0 ? '+' : kg < 0 ? '−' : '';
  const abs = Math.abs(kg);
  if (unit === 'kg') return `${sign}${abs.toFixed(1)} kg`;
  return `${sign}${(abs * 2.20462).toFixed(1)} lb`;
}

export function toKg(value: number, unit: Settings['weightUnit'], extraLb = 0): number {
  if (unit === 'kg') return value;
  if (unit === 'lb') return value / 2.20462;
  return (value * 14 + extraLb) / 2.20462;
}
