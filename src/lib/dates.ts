import { addMonths, differenceInCalendarDays, format, set, subDays } from 'date-fns';

export const toISO = (d: Date) => format(d, 'yyyy-MM-dd');

export function parseISODate(s: string): Date | null {
  // Read by hand: date-fns parse and format are too slow for every product on every keystroke.
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
  if (!match) return null;
  const [year, month, day] = [Number(match[1]), Number(match[2]) - 1, Number(match[3])];
  const d = new Date(2000, 0, 1);
  d.setFullYear(year, month, day); // unlike new Date(), keeps years below 100
  return year > 0 && d.getMonth() === month && d.getDate() === day ? d : null;
}

function mustParse(s: string): Date {
  const d = parseISODate(s);
  if (!d) throw new Error(`Invalid date: ${s}`);
  return d;
}

/** date-fns clamps to the last day of the month when the day doesn't exist. */
export const expiryDate = (purchase: string, months: number) => toISO(addMonths(mustParse(purchase), months));
export const daysLeft = (expiry: string, today: Date) => differenceInCalendarDays(mustParse(expiry), today);
export const reminderAt = (expiry: string, daysBefore: number) =>
  set(subDays(mustParse(expiry), daysBefore), { hours: 9, minutes: 0, seconds: 0, milliseconds: 0 });
