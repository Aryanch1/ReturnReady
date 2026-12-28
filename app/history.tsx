import React, { useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Badge, GhostButton, GlassCard, Rise, Screen, SectionTitle, TicketCard, UrgencyPill, WindowMeter } from '@/components/ui';
import { daysLeftLabel, deadlineISO, moneyLabel, openOrder, refundTotal, urgencyFor, windowUsed } from '@/lib/returns';
import { useApp } from '@/lib/store';
import { palette, type } from '@/lib/theme';
import { dateLabel, timeLabel } from '@/lib/types';

export default function HistoryScreen() {
  const { purchases, history, deletePurchase, clearHistory } = useApp();
  const [highlight, setHighlight] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const ordered = useMemo(() => [...openOrder(purchases), ...purchases.filter((p) => p.returned)], [purchases]);
  const returned = purchases.filter((p) => p.returned);
  const refresh = () => { setRefreshing(true); setTimeout(() => setRefreshing(false), 650); };
  const reuse = (detail: string | null, title: string) => {
    const purchase = purchases.find((p) => title.includes(p.item));
    if (purchase) {
      setHighlight(purchase.id);
      setNotice('Highlighted below: ' + purchase.item + ', back by ' + deadlineISO(purchase) + '.');
    } else {
      setNotice(detail ?? title);
    }
  };
  return (
    <Screen eyebrow="RETURNREADY · HISTORY" title="Returns, kept."
      sub="Selections start fresh every visit. Returned items, refund totals, and coach plans stay here."
      refreshing={refreshing} onRefresh={refresh}>
      <GlassCard>
        <Text style={styles.cardLabel}>REFUNDS RECEIVED</Text>
        <Text style={styles.bigNumber}>{moneyLabel(refundTotal(purchases))}</Text>
        <Text style={styles.body}>{returned.length} {returned.length === 1 ? 'item' : 'items'} returned so far. Every deadline met is money back in your pocket.</Text>
      </GlassCard>
      {notice ? <Text style={styles.okText}>{notice}</Text> : null}
      <SectionTitle>All purchases</SectionTitle>
      {ordered.length === 0 ? <Text style={styles.body}>No purchases yet. Add one on the Purchases tab.</Text> : null}
      {ordered.map((p, i) => (
        <Rise key={p.id} index={i}>
          <TicketCard highlight={highlight === p.id}>
            <View style={styles.rowBetween}>
              <Text style={[type.subtitle, styles.flex]}>{p.item}</Text>
              {p.demo ? <Badge label="DEMO" /> : null}
            </View>
            <Text style={styles.body}>{p.store} · bought {p.purchaseDateISO} · back by {deadlineISO(p)} · {moneyLabel(p.price)}{p.returned ? ' · refund ' + moneyLabel(p.refund ?? p.price) : ''}</Text>
            <WindowMeter used={windowUsed(p)} urgency={urgencyFor(p)} />
            <UrgencyPill urgency={urgencyFor(p)} detail={daysLeftLabel(p)} />
            <GhostButton label="Remove" onPress={() => deletePurchase(p.id)} />
          </TicketCard>
        </Rise>
      ))}
      <SectionTitle>Past plans and returns</SectionTitle>
      {history.length === 0 ? <Text style={styles.body}>Nothing yet. Added purchases, returns, and coach drafts will appear here.</Text> : null}
      {history.map((h) => (
        <GlassCard key={h.id}>
          <Text style={type.bodyStrong}>{h.title}</Text>
          <Text style={styles.body}>{dateLabel(h.at)} · {timeLabel(h.at)}{h.detail ? ' · ' + h.detail : ''}</Text>
          <GhostButton label="Show" onPress={() => reuse(h.detail, h.title)} />
        </GlassCard>
      ))}
      {history.length ? <GhostButton label="Clear history" onPress={clearHistory} /> : null}
    </Screen>
  );
}
const styles = StyleSheet.create({
  body: { ...type.body, color: palette.body },
  flex: { flex: 1 },
  cardLabel: { ...type.label, color: palette.coralDeep },
  bigNumber: { fontFamily: 'Archivo_800ExtraBold', fontSize: 40, lineHeight: 44, color: palette.ink },
  rowBetween: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  okText: { ...type.body, color: palette.ok },
});
