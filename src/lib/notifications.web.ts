import { AppData } from './types';

// Reminders are native-only in the MVP. The web preview skips them.
export async function ensurePermission(): Promise<boolean> {
  return false;
}
export async function rescheduleReminders(_data: AppData): Promise<void> {}
