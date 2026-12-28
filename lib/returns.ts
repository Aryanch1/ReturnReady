import type { Purchase, PurchaseInput } from './types';

/** Pure return-window engine: deadlines, urgency, money, validation. */
export function parseISODate(iso: string): number | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso.trim());
  if (!m) return null;
  const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  if (d.getFullYear() !== Number(m[1]) || d.getMonth() !== Number(m[2]) - 1 || d.getDate() !== Number(m[3])) return null;
  return d.getTime();
}
export function toISODate(at: number): string {
  const d = new Date(at);
  const p = (n: number) => String(n).padStart(2, '0');
  return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate());
}
export function todayISO(now: number = Date.now()): string { return toISODate(now); }
export function addDaysISO(iso: string, days: number): string | null {
  const t = parseISODate(iso); if (t === null) return null;
  const d = new Date(t); d.setDate(d.getDate() + days); return toISODate(d.getTime());
}
/** Last day the item can be returned: purchase date plus the window. */
export function deadlineISO(p: Pick<Purchase, 'purchaseDateISO' | 'windowDays'>): string | null {
  return addDaysISO(p.purchaseDateISO, Math.max(0, Math.round(p.windowDays)));
}
/** Whole days from today until the deadline. 0 means due today, negative means past. */
export function daysLeft(p: Pick<Purchase, 'purchaseDateISO' | 'windowDays'>, now: number = Date.now()): number | null {
  const dl = deadlineISO(p); if (dl === null) return null;
  const a = parseISODate(todayISO(now)); const b = parseISODate(dl);
  if (a === null || b === null) return null;
  return Math.round((b - a) / 86400000);
}
export type Urgency = 'safe' | 'soon' | 'urgent' | 'expired' | 'returned';
export function urgencyFor(p: Purchase, now: number = Date.now()): Urgency {
  if (p.returned) return 'returned';
  const left = daysLeft(p, now);
  if (left === null) return 'safe';
  if (left < 0) return 'expired';
  if (left <= 2) return 'urgent';
  if (left <= 7) return 'soon';
  return 'safe';
}
export function daysLeftLabel(p: Purchase, now: number = Date.now()): string {
  if (p.returned) return 'Returned';
  const left = daysLeft(p, now);
  if (left === null) return 'No deadline';
  if (left < 0) return Math.abs(left) + (Math.abs(left) === 1 ? ' day past deadline' : ' days past deadline');
  if (left === 0) return 'Last day today';
  if (left === 1) return '1 day left';
  return left + ' days left';
}
/** Fraction of the return window already used, 0 to 1. Drives the stub meter. */
export function windowUsed(p: Pick<Purchase, 'purchaseDateISO' | 'windowDays'>, now: number = Date.now()): number {
  const start = parseISODate(p.purchaseDateISO);
  if (start === null || p.windowDays <= 0) return 0;
  const today = parseISODate(todayISO(now));
  if (today === null) return 0;
  return Math.max(0, Math.min(1, (today - start) / (p.windowDays * 86400000)));
}
export function moneyLabel(amount: number): string {
  const rounded = Math.round(amount * 100) / 100;
  return '$' + rounded.toLocaleString('en-US', { minimumFractionDigits: Number.isInteger(rounded) ? 0 : 2, maximumFractionDigits: 2 });
}
/** Open (not returned) purchases, soonest deadline first, expired first of all. */
export function openOrder(purchases: Purchase[], now: number = Date.now()): Purchase[] {
  return purchases.filter((p) => !p.returned).sort((a, b) => {
    const da = daysLeft(a, now) ?? 99999; const db = daysLeft(b, now) ?? 99999;
    if (da !== db) return da - db;
    return b.price - a.price;
  });
}
export function nearestDeadline(purchases: Purchase[], now: number = Date.now()): Purchase | null {
  const open = openOrder(purchases, now).filter((p) => (daysLeft(p, now) ?? -1) >= 0);
  return open[0] ?? null;
}
/** Money still recoverable: prices of open purchases not yet expired. */
export function moneyAtRisk(purchases: Purchase[], now: number = Date.now()): number {
  return purchases
    .filter((p) => !p.returned && (daysLeft(p, now) ?? -1) >= 0)
    .reduce((sum, p) => sum + p.price, 0);
}
/** Money whose window already closed without a return. */
export function moneyExpired(purchases: Purchase[], now: number = Date.now()): number {
  return purchases
    .filter((p) => !p.returned && (daysLeft(p, now) ?? 0) < 0)
    .reduce((sum, p) => sum + p.price, 0);
}
export function refundTotal(purchases: Purchase[]): number {
  return purchases.filter((p) => p.returned).reduce((sum, p) => sum + (p.refund ?? p.price), 0);
}
export interface Summary {
  atRisk: number; expiredMoney: number; refunds: number;
  open: number; urgent: number; returned: number; nearest: Purchase | null;
}
export function summarize(purchases: Purchase[], now: number = Date.now()): Summary {
  return {
    atRisk: moneyAtRisk(purchases, now),
    expiredMoney: moneyExpired(purchases, now),
    refunds: refundTotal(purchases),
    open: purchases.filter((p) => !p.returned).length,
    urgent: purchases.filter((p) => urgencyFor(p, now) === 'urgent' || urgencyFor(p, now) === 'expired').length,
    returned: purchases.filter((p) => p.returned).length,
    nearest: nearestDeadline(purchases, now),
  };
}
/** One-trip checklist: group open items by store, soonest first. */
export function tripChecklist(purchases: Purchase[], now: number = Date.now()): { store: string; items: Purchase[] }[] {
  const groups = new Map<string, Purchase[]>();
  for (const p of openOrder(purchases, now)) {
    const key = p.store.trim() || 'Store';
    const list = groups.get(key) ?? [];
    list.push(p); groups.set(key, list);
  }
  return [...groups.entries()].map(([store, items]) => ({ store, items }));
}
export function validatePurchase(input: PurchaseInput, now: number = Date.now()): string[] {
  const errors: string[] = [];
  if (!input.item.trim()) errors.push('Name the item.');
  if (!input.store.trim()) errors.push('Name the store.');
  const bought = parseISODate(input.purchaseDateISO);
  if (bought === null) errors.push('Pick a valid purchase date (yyyy-mm-dd).');
  else if (bought > (parseISODate(todayISO(now)) ?? now)) errors.push('Purchase date cannot be in the future.');
  if (!Number.isFinite(input.windowDays) || input.windowDays < 1 || input.windowDays > 365) errors.push('Return window must be 1 to 365 days.');
  if (!Number.isFinite(input.price) || input.price < 0 || input.price > 1000000) errors.push('Price must be 0 or more.');
  return errors;
}
export function returnSteps(p: Purchase, now: number = Date.now()): string[] {
  const dl = deadlineISO(p);
  return [
    'Check the item over: ' + (p.note.trim() || 'keep tags, box and receipt together') + '.',
    'Bring the receipt or order email, the card you paid with, and photo ID in case ' + (p.store.trim() || 'the store') + ' asks.',
    'Go before ' + (dl ?? 'the deadline') + ' (' + daysLeftLabel(p, now).toLowerCase() + '). Earlier in the day is usually a shorter queue.',
    'Ask for the refund to your original payment method, and keep the return receipt until the money lands.',
  ];
}
