import React, { useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Badge, Chip, Field, GhostButton, GlassCard, PrimaryButton, Rise, Screen, SectionTitle, Stepper, TicketCard, UrgencyPill, WindowMeter } from '@/components/ui';
import { daysLeftLabel, deadlineISO, moneyLabel, openOrder, todayISO, urgencyFor, validatePurchase, windowUsed } from '@/lib/returns';
import { useApp } from '@/lib/store';
import { palette, type, useResponsive } from '@/lib/theme';
import { NOTE_IDEAS, WINDOW_OPTIONS } from '@/lib/types';

/**
 * Purchases screen. Form selections start fresh every visit (never
 * persisted); saved purchases and history are kept.
 */
export default function PurchasesScreen() {
  const { purchases, addPurchase, deletePurchase, markReturned, reopenPurchase, recordHistory } = useApp();
  const r = useResponsive();
  const [item, setItem] = useState('');
  const [store, setStore] = useState('');
  const [purchaseDateISO, setPurchaseDateISO] = useState(todayISO());
  const [windowDays, setWindowDays] = useState(30);
  const [priceText, setPriceText] = useState('');
  const [note, setNote] = useState(NOTE_IDEAS[0]);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const ordered = useMemo(() => [...openOrder(purchases), ...purchases.filter((p) => p.returned)], [purchases]);
  const refresh = () => { setRefreshing(true); setTimeout(() => setRefreshing(false), 650); };
  const submit = () => {
    const input = {
      item: item.trim(), store: store.trim(), purchaseDateISO: purchaseDateISO.trim(),
      windowDays, price: Number(priceText.replace(/[^0-9.]/g, '')) || 0, note: note.trim(),
    };
    const errors = validatePurchase(input);
    if (errors.length) { setError(errors.join(' ')); setNotice(null); return; }
    const purchase = addPurchase(input);
    recordHistory('Added ' + purchase.item, 'purchase', purchase.store + ' · back by ' + deadlineISO(purchase) + ' · ' + moneyLabel(purchase.price));
    setError(null);
    setNotice('Saved: ' + purchase.item + ' must be back by ' + deadlineISO(purchase) + ' (' + daysLeftLabel(purchase).toLowerCase() + '). It is in the list below.');
    setItem(''); setStore(''); setPriceText('');
  };
  const form = (
    <GlassCard>
      <Text style={styles.cardLabel}>NEW PURCHASE</Text>
      <Field label="Item" placeholder="Running shoes, wrong size" value={item} onChangeText={setItem} />
      <Field label="Store" placeholder="Where you bought it" value={store} onChangeText={setStore} />
      <Field label="Purchase date (yyyy-mm-dd)" placeholder={todayISO()} value={purchaseDateISO} onChangeText={setPurchaseDateISO} />
      <Text style={styles.cardLabel}>RETURN WINDOW</Text>
      <View style={styles.chipRow}>
        {WINDOW_OPTIONS.map((d) => (
          <Chip key={d} label={d + ' days'} selected={windowDays === d} onPress={() => setWindowDays(d)} />
        ))}
      </View>
      <Stepper label="Window days" value={windowDays} unit="days" step={1} min={1} max={365} onChange={setWindowDays} />
      <Field label="Price paid ($)" placeholder="89" value={priceText} onChangeText={setPriceText} keyboardType="decimal-pad" />
      <Text style={styles.cardLabel}>CONDITION AND RECEIPT</Text>
      <View style={styles.chipRow}>
        {NOTE_IDEAS.map((idea) => (
          <Chip key={idea} label={idea} selected={note === idea} onPress={() => setNote(idea)} />
        ))}
      </View>
      <Field label="Note" placeholder="Tags on, receipt in the box" value={note} onChangeText={setNote} />
      {error ? <Text style={styles.errorText}>{error}</Text> : null}
      {notice ? <Text style={styles.okText}>{notice}</Text> : null}
      <PrimaryButton label="Save purchase and watch deadline" onPress={submit} />
    </GlassCard>
  );
  const list = (
    <>
      <SectionTitle>Your purchases</SectionTitle>
      {ordered.length === 0 ? <Text style={styles.body}>No purchases yet. Save your first one above.</Text> : null}
      {ordered.map((p, i) => (
        <Rise key={p.id} index={i}>
          <TicketCard>
            <View style={styles.rowBetween}>
              <Text style={[type.subtitle, styles.flex]}>{p.item}</Text>
              {p.demo ? <Badge label="DEMO" /> : null}
            </View>
            <Text style={styles.body}>{p.store} · bought {p.purchaseDateISO} · {p.windowDays} day window · back by {deadlineISO(p)}</Text>
            <Text style={styles.body}>{moneyLabel(p.price)}{p.returned ? ' · refund ' + moneyLabel(p.refund ?? p.price) : ''} · {p.note || 'No note'}</Text>
            <WindowMeter used={windowUsed(p)} urgency={urgencyFor(p)} />
            <UrgencyPill urgency={urgencyFor(p)} detail={daysLeftLabel(p)} />
            <View style={styles.actionRow}>
              {p.returned
                ? <GhostButton label="Reopen" onPress={() => reopenPurchase(p.id)} />
                : <GhostButton label="Mark returned" onPress={() => { markReturned(p.id); recordHistory('Returned ' + p.item, 'purchase', moneyLabel(p.price) + ' refund from ' + p.store); }} />}
              <GhostButton label="Remove" onPress={() => deletePurchase(p.id)} />
            </View>
          </TicketCard>
        </Rise>
      ))}
    </>
  );
  return (
    <Screen eyebrow="RETURNREADY · PURCHASES" title="Track every deadline."
      sub="Add the item, store, date, window and price once. The deadline, days left and urgency update themselves."
      refreshing={refreshing} onRefresh={refresh}>
      {r.twoPane ? (
        <View style={styles.twoPane}>
          <View style={styles.paneMain}>{form}</View>
          <View style={styles.paneSide}>{list}</View>
        </View>
      ) : (<>{form}{list}</>)}
    </Screen>
  );
}
const styles = StyleSheet.create({
  body: { ...type.body, color: palette.body },
  flex: { flex: 1 },
  cardLabel: { ...type.label, color: palette.coralDeep },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  rowBetween: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  actionRow: { flexDirection: 'row', gap: 10, flexWrap: 'wrap' },
  errorText: { ...type.body, color: palette.error },
  okText: { ...type.body, color: palette.ok },
  twoPane: { flexDirection: 'row', gap: 20, alignItems: 'flex-start' },
  paneMain: { flex: 1 },
  paneSide: { flex: 1, gap: 16 },
});
