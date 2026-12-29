/** "1250.5" -> 125050. Returns null when the text is not a valid price. */
export function toCents(text: string): number | null {
  const m = /^(\d+)(?:\.(\d{1,2}))?$/.exec(text.trim());
  if (!m) return null;
  const cents = Number(m[1]) * 100 + Number((m[2] ?? '').padEnd(2, '0'));
  return Number.isSafeInteger(cents) ? cents : null;
}

export const formatCents = (cents: number) => (cents / 100).toFixed(2);
