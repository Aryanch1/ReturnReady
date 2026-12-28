// Node test for the ReturnReady return-window engine (lib/returns.ts).
// Run: node tests/returns.test.mjs  (Node type-strips the .ts import)
import assert from 'node:assert';
import {
  addDaysISO, daysLeft, daysLeftLabel, deadlineISO, moneyAtRisk, moneyExpired,
  moneyLabel, nearestDeadline, openOrder, refundTotal, returnSteps, summarize,
  tripChecklist, urgencyFor, validatePurchase, windowUsed,
} from '../lib/returns.ts';

let passed = 0;
function check(name, fn) { fn(); passed += 1; console.log('ok -', name); }

const NOW = new Date(2026, 11, 28, 10, 0).getTime(); // 2026-12-28 local
const mk = (id, extra) => ({
  id, item: id, store: 'Store', purchaseDateISO: '2026-12-01', windowDays: 30,
  price: 50, note: 'Tags on', returned: false, refund: null,
  savedAt: 0, returnedAt: null, ...extra,
});

check('deadline is purchase date plus window, across month edges', () => {
  assert.equal(deadlineISO(mk('a')), '2026-12-31');
  assert.equal(deadlineISO(mk('a', { purchaseDateISO: '2026-12-28', windowDays: 14 })), '2027-01-11');
  assert.equal(addDaysISO('2026-03-01', -1), '2026-02-28');
  assert.equal(deadlineISO(mk('a', { purchaseDateISO: 'not-a-date' })), null);
});
check('days left counts whole days, zero is last day', () => {
  assert.equal(daysLeft(mk('a'), NOW), 3);
  assert.equal(daysLeft(mk('a', { purchaseDateISO: '2026-11-28' }), NOW), 0);
  assert.equal(daysLeft(mk('a', { purchaseDateISO: '2026-11-20' }), NOW), -8);
  assert.equal(daysLeftLabel(mk('a', { purchaseDateISO: '2026-11-28' }), NOW), 'Last day today');
  assert.equal(daysLeftLabel(mk('a', { purchaseDateISO: '2026-11-29' }), NOW), '1 day left');
  assert.equal(daysLeftLabel(mk('a', { returned: true }), NOW), 'Returned');
});
check('urgency bands safe soon urgent expired returned', () => {
  assert.equal(urgencyFor(mk('a', { purchaseDateISO: '2026-12-20' }), NOW), 'safe'); // 22 left
  assert.equal(urgencyFor(mk('a'), NOW), 'soon'); // 3 left
  assert.equal(urgencyFor(mk('a', { purchaseDateISO: '2026-11-30' }), NOW), 'urgent'); // 2 left
  assert.equal(urgencyFor(mk('a', { purchaseDateISO: '2026-11-28' }), NOW), 'urgent'); // 0 left
  assert.equal(urgencyFor(mk('a', { purchaseDateISO: '2026-11-20' }), NOW), 'expired');
  assert.equal(urgencyFor(mk('a', { returned: true }), NOW), 'returned');
});
check('money at risk excludes returned and expired, refunds total', () => {
  const list = [
    mk('open', { price: 89 }),
    mk('expired', { purchaseDateISO: '2026-11-01', price: 40 }),
    mk('back', { returned: true, price: 120, refund: 115 }),
    mk('back2', { returned: true, price: 30, refund: null }),
  ];
  assert.equal(moneyAtRisk(list, NOW), 89);
  assert.equal(moneyExpired(list, NOW), 40);
  assert.equal(refundTotal(list), 145);
  assert.equal(moneyLabel(89), '$89');
  assert.equal(moneyLabel(12.5), '$12.50');
});
check('open order soonest first, nearest skips expired', () => {
  const list = [
    mk('later', { purchaseDateISO: '2026-12-20' }),
    mk('expired', { purchaseDateISO: '2026-11-01' }),
    mk('soon', {}),
    mk('done', { returned: true }),
  ];
  assert.deepEqual(openOrder(list, NOW).map((p) => p.id), ['expired', 'soon', 'later']);
  assert.equal(nearestDeadline(list, NOW).id, 'soon');
  assert.equal(nearestDeadline([], NOW), null);
});
check('window used fraction clamps 0 to 1', () => {
  assert.equal(windowUsed(mk('a', { purchaseDateISO: '2026-12-28' }), NOW), 0);
  assert.equal(windowUsed(mk('a', { purchaseDateISO: '2026-11-13', windowDays: 30 }), NOW), 1);
  const half = windowUsed(mk('a', { purchaseDateISO: '2026-12-13', windowDays: 30 }), NOW);
  assert.ok(Math.abs(half - 0.5) < 0.001);
});
check('summary and trip checklist group by store', () => {
  const list = [
    mk('shoes', { store: 'Sports', price: 89 }),
    mk('hat', { store: 'Sports', purchaseDateISO: '2026-12-10', price: 25 }),
    mk('tv', { store: 'Electro', purchaseDateISO: '2026-11-28', price: 300 }),
    mk('jacket', { returned: true, price: 120, refund: 120 }),
  ];
  const s = summarize(list, NOW);
  assert.equal(s.atRisk, 414);
  assert.equal(s.refunds, 120);
  assert.equal(s.open, 3);
  assert.equal(s.urgent, 1);
  assert.equal(s.nearest.id, 'tv');
  const trip = tripChecklist(list, NOW);
  assert.equal(trip.length, 2);
  assert.equal(trip[0].store, 'Electro'); // soonest deadline first
  assert.equal(trip[1].items.length, 2);
});
check('validation catches bad input', () => {
  assert.deepEqual(validatePurchase(mk('ok'), NOW), []);
  assert.ok(validatePurchase(mk('x', { item: ' ' }), NOW).length >= 1);
  assert.ok(validatePurchase(mk('x', { purchaseDateISO: '28/12/2026' }), NOW).length >= 1);
  assert.ok(validatePurchase(mk('x', { purchaseDateISO: '2027-01-05' }), NOW).length >= 1);
  assert.ok(validatePurchase(mk('x', { windowDays: 0 }), NOW).length >= 1);
  assert.ok(validatePurchase(mk('x', { price: -5 }), NOW).length >= 1);
});
check('return steps name the deadline and store', () => {
  const steps = returnSteps(mk('shoes', { store: 'Sports' }), NOW);
  assert.equal(steps.length, 4);
  assert.ok(steps[2].includes('2026-12-31'));
  assert.ok(steps[1].includes('Sports'));
});

console.log(passed + ' checks passed');
