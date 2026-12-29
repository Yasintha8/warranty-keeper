import { addMonths, differenceInCalendarDays, format, isValid, parse, set, subDays } from 'date-fns';

export const toISO = (d: Date) => format(d, 'yyyy-MM-dd');

export function parseISODate(s: string): Date | null {
  const d = parse(s, 'yyyy-MM-dd', new Date(2000, 0, 1));
  return isValid(d) && toISO(d) === s ? d : null;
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
