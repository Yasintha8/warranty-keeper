import { listProducts } from '../../db/products';
import { getSetting } from '../../db/settings';
import type { Db } from '../../db/types';
import { cancelAll, hasPermission, requestPermission, schedule } from '../../lib/notifications';
import { planReminders } from './plan';

let queue = Promise.resolve();

export const notificationsAllowed = () => hasPermission();

/** Cancels every reminder and schedules the next ones again. Runs one at a time and never throws. */
export function refreshReminders(db: Db, now = () => new Date()) {
  queue = queue.then(async () => {
    await cancelAll();
    if ((await getSetting(db, 'reminders')) === 'off' || !(await hasPermission())) return;
    const products = await listProducts(db);
    for (const r of planReminders(products, now())) {
      const p = products.find((x) => x.id === r.productId)!;
      // One failure must not stop the rest: the old reminders are already cancelled.
      try {
        await schedule({ title: `${p.name} warranty`, body: `${r.daysBefore} days left. Expires ${p.expiry_date}.`, productId: p.id }, r.at);
      } catch (e) { console.warn('Reminder failed', e); }
    }
  }).catch((e) => console.warn('Reminders failed', e));
  return queue;
}

/** Call after saving: this is when the user needs reminders, so ask now. */
export async function askAndRefresh(db: Db) {
  try { if ((await getSetting(db, 'reminders')) !== 'off') await requestPermission(); } catch (e) { console.warn(e); }
  await refreshReminders(db);
}

/** Development only. */
export async function sendTestReminder(db: Db) {
  const [p] = await listProducts(db);
  if (p && (await requestPermission())) await schedule({ title: `${p.name} warranty`, body: 'Test reminder', productId: p.id }, 10);
}
