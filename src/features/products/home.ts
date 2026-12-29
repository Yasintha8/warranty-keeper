import type { ProductRow } from '../../db/types';
import { daysLeft } from '../../lib/dates';
import { Status, status } from './rules';

export function countByStatus(products: ProductRow[], today: Date) {
  const counts: Record<Status, number> = { active: 0, endingSoon: 0, expired: 0 };
  for (const p of products) counts[status(p.expiry_date, today)]++;
  return counts;
}

/** Valid products first (nearest expiry first), then expired (most recent first). */
export function homeList(products: ProductRow[], today: Date, search: string, filter: Status | null) {
  const q = search.trim().toLowerCase();
  return products
    .map((p) => ({ ...p, status: status(p.expiry_date, today), daysLeft: daysLeft(p.expiry_date, today) }))
    .filter((p) => (!filter || p.status === filter) && [p.name, p.brand, p.shop].some((t) => t.toLowerCase().includes(q)))
    .sort((a, b) => {
      const aOld = a.daysLeft < 0, bOld = b.daysLeft < 0;
      if (aOld !== bOld) return aOld ? 1 : -1;
      return aOld ? b.daysLeft - a.daysLeft : a.daysLeft - b.daysLeft;
    });
}

export type HomeItem = ReturnType<typeof homeList>[number];
