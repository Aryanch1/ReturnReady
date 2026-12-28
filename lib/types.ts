import Constants from 'expo-constants';

export interface Purchase {
  id: string;
  item: string;
  store: string;
  /** Day bought, ISO yyyy-mm-dd. */
  purchaseDateISO: string;
  /** Return window length in days from the purchase date. */
  windowDays: number;
  /** Price paid, in dollars. */
  price: number;
  /** Condition and receipt note, free text. */
  note: string;
  returned: boolean;
  /** Refund received when returned, in dollars. */
  refund: number | null;
  demo?: boolean;
  savedAt: number;
  returnedAt: number | null;
}
export type PurchaseInput = Omit<Purchase, 'id' | 'savedAt' | 'demo' | 'returnedAt' | 'returned' | 'refund'>;

export const WINDOW_OPTIONS: number[] = [14, 30, 45, 60, 90];
export const NOTE_IDEAS: string[] = [
  'Tags on, receipt in the box',
  'Opened once, receipt by email',
  'Unopened, gift receipt',
  'Box kept, receipt in wallet',
];
export type HistoryKind = 'coach' | 'purchase';
export interface HistoryEntry {
  id: string; at: number; title: string; kind: HistoryKind;
  detail: string | null;
}
export type CoachKind = 'steps' | 'message' | 'trip';
export interface CoachResult { message: string; tips: string[]; source: 'live' | 'demo'; }
export const COACH_KINDS: { id: CoachKind; label: string }[] = [
  { id: 'steps', label: 'Return steps' },
  { id: 'message', label: 'Polite store message' },
  { id: 'trip', label: 'Return trip checklist' },
];
export const DISCLAIMER = 'ReturnReady is a personal reminder aid for return windows you enter yourself. Store policies vary and can change, so always confirm the deadline and conditions with the store. It gives no financial or legal advice.';
export const DEMO_NOTE = 'The coach runs on a labelled DEMO on-device engine until the server backend is connected with its server side key. Deadlines, urgency, money at risk, saved purchases and history work fully on device either way. Demo purchases are labelled DEMO and are not real purchases.';
export function timeLabel(at: number): string {
  const d = new Date(at); const h24 = d.getHours(); const h = h24 % 12 === 0 ? 12 : h24 % 12;
  const m = String(d.getMinutes()).padStart(2, '0');
  return h + ':' + m + ' ' + (h24 >= 12 ? 'PM' : 'AM');
}
export function dateLabel(at: number): string {
  return new Date(at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}
export const appVersionLabel: string = Constants.expoConfig?.version ?? '1.0.0';
