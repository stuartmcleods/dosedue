export type Category = 'glp1-injection' | 'glp1-tablet' | 'trt' | 'peptide' | 'other';
export type Form = 'injection' | 'tablet' | 'topical';
export type Unit = 'mg' | 'mcg' | 'ml' | 'IU' | 'units' | 'pumps';

export type Schedule =
  | { type: 'daily' }
  | { type: 'interval'; days: number } // e.g. every 7 days for a weekly jab
  | { type: 'weekdays'; days: number[] }; // 0 = Sunday ... 6 = Saturday

export interface Medication {
  id: string;
  name: string;
  compound?: string; // e.g. tirzepatide
  category: Category;
  form: Form;
  dose: number;
  unit: Unit;
  schedule: Schedule;
  time: string; // "HH:MM" reminder time
  startDate: string; // YYYY-MM-DD
  halfLifeHours?: number; // used for the estimated level chart
  concentrationMgPerMl?: number; // for vials: turns mg into ml / syringe units
  dosesLeft?: number; // stock count, decremented on each log
  supplier?: string; // pharmacy or clinic
  notes?: string;
  reminders: boolean;
  archived?: boolean;
  createdAt: string;
}

export type Site =
  | 'Stomach L'
  | 'Stomach R'
  | 'Thigh L'
  | 'Thigh R'
  | 'Arm L'
  | 'Arm R'
  | 'Glute L'
  | 'Glute R';

export interface DoseLog {
  id: string;
  medId: string;
  takenAt: string; // ISO timestamp
  dose: number;
  unit: Unit;
  site?: Site;
  sideEffects?: string[];
  notes?: string;
}

export interface WeightEntry {
  id: string;
  date: string; // YYYY-MM-DD
  kg: number;
}

export interface Settings {
  weightUnit: 'kg' | 'st' | 'lb';
  goalKg?: number;
  disclaimerAccepted: boolean;
  onboarded?: boolean;
  goal?: string;
  struggle?: string;
  proteinTargetG?: number;
  waterTargetMl?: number;
}

export interface FuelEntry {
  date: string; // YYYY-MM-DD
  proteinG: number;
  waterMl: number;
}

export interface AppData {
  version: 1;
  meds: Medication[];
  logs: DoseLog[];
  weights: WeightEntry[];
  fuel?: FuelEntry[];
  settings: Settings;
}
