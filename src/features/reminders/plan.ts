import { reminderAt } from '../../lib/dates';

export type Reminder = { productId: number; daysBefore: 30 | 7; at: Date };

/** Next 60 future reminders (iPhone keeps at most 64 waiting). */
export function planReminders(products: { id: number; expiry_date: string }[], now: Date): Reminder[] {
  return products
    .flatMap((p) => ([30, 7] as const).map((daysBefore) => ({ productId: p.id, daysBefore, at: reminderAt(p.expiry_date, daysBefore) })))
    .filter((r) => r.at > now)
    .sort((a, b) => a.at.getTime() - b.at.getTime())
    .slice(0, 60);
}
