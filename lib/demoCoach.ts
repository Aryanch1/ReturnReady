import { deadlineISO, daysLeftLabel, moneyLabel, returnSteps, tripChecklist } from './returns';
import type { CoachKind, CoachResult, Purchase } from './types';

/** Labelled DEMO coach: plain-words return steps over the purchase data. */
export function demoCoach(kind: CoachKind, purchase: Purchase, note: string, all: Purchase[] = [purchase]): CoachResult {
  const item = purchase.item.replace(/^Demo:\s*/i, '').trim() || 'your item';
  const store = purchase.store.trim() || 'the store';
  const dl = deadlineISO(purchase) ?? 'the deadline';
  let message: string;
  if (kind === 'message') {
    message = 'Hello ' + store + ' team, I bought ' + item + ' on ' + purchase.purchaseDateISO
      + ' for ' + moneyLabel(purchase.price) + ' and I would like to return it. '
      + (purchase.note.trim() ? 'Condition: ' + purchase.note.trim() + '. ' : '')
      + 'I understand the return window runs to ' + dl + '. Could you please confirm what I should bring, '
      + 'and whether the refund goes back to my original payment method? Thank you for your help.';
  } else if (kind === 'trip') {
    const groups = tripChecklist(all);
    message = 'One trip, ' + groups.length + (groups.length === 1 ? ' stop' : ' stops') + ': '
      + groups.map((g) => g.store + ' (' + g.items.map((p) => p.item.replace(/^Demo:\s*/i, '') + ', ' + daysLeftLabel(p).toLowerCase()).join('; ') + ')').join(' then ')
      + '. Pack every receipt and box before you leave, and start with the soonest deadline.';
  } else {
    message = item + ' from ' + store + ': ' + daysLeftLabel(purchase).toLowerCase() + ', deadline ' + dl + '. '
      + returnSteps(purchase).join(' ');
  }
  if (note.trim()) message += ' ' + note.trim();
  return {
    message,
    tips: [
      'Photograph the receipt now, so a lost paper copy never blocks the return.',
      'Keep tags and packaging until you are sure you are keeping the item.',
      'Confirm the store policy before you travel; windows and conditions vary by store.',
    ],
    source: 'demo',
  };
}
export function demoAnswer(question: string, purchase: Purchase): string {
  const q = question.toLowerCase();
  if (q.includes('receipt') || q.includes('lost')) {
    return 'Ask ' + (purchase.store.trim() || 'the store') + ' about a lookup from the card you paid with or your order email. Policies vary, so confirm before you travel.';
  }
  if (q.includes('deadline') || q.includes('when') || q.includes('last day')) {
    return purchase.item + ' must be back by ' + (deadlineISO(purchase) ?? 'its deadline') + ' (' + daysLeftLabel(purchase).toLowerCase() + ').';
  }
  if (q.includes('refund') || q.includes('money')) {
    return 'You paid ' + moneyLabel(purchase.price) + '. Ask for the refund to your original payment method and keep the return receipt until it lands.';
  }
  return 'For ' + purchase.item + ', the next step is simple: ' + returnSteps(purchase)[0];
}
