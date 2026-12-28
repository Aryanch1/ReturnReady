import { useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Badge, GhostButton, GlassCard, PrimaryButton, Rise, Screen, SectionTitle, TicketCard, UrgencyPill, WindowMeter } from '@/components/ui';
import { daysLeft, daysLeftLabel, deadlineISO, moneyLabel, openOrder, summarize, tripChecklist, urgencyFor, windowUsed } from '@/lib/returns';
import { useApp } from '@/lib/store';
import { palette, type, useResponsive } from '@/lib/theme';
import { DEMO_NOTE } from '@/lib/types';

export default function TodayScreen() {
  const router = useRouter();
  const { purchases, demoActive, clearDemo, markReturned, recordHistory } = useApp();
  const r = useResponsive();
  const [refreshing, setRefreshing] = useState(false);
  const [tick, setTick] = useState(0);
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const summary = useMemo(() => { void tick; return summarize(purchases); }, [purchases, tick]);
  const ordered = useMemo(() => { void tick; return openOrder(purchases).slice(0, 4); }, [purchases, tick]);
  const trip = useMemo(() => { void tick; return tripChecklist(purchases); }, [purchases, tick]);
  const nearest = summary.nearest;
  const refresh = () => {
    setRefreshing(true);
    setTimeout(() => { setTick((t) => t + 1); setRefreshing(false); }, 650);
  };
  const hero = (
    <GlassCard>
      <Text style={styles.cardLabel}>MONEY AT RISK</Text>
      <Text style={styles.heroNumber}>{moneyLabel(summary.atRisk)}</Text>
      <Text style={styles.body}>
        {summary.open === 0
          ? 'Nothing waiting to go back. Add a purchase and its deadline is watched for you.'
          : summary.open + (summary.open === 1 ? ' purchase' : ' purchases') + ' still inside the return window'
            + (summary.urgent ? ', ' + summary.urgent + ' needing attention now.' : '.')}
      </Text>
      {nearest ? (
        <>
          <Text style={styles.cardLabel}>NEAREST DEADLINE</Text>
          <Text style={type.subtitle}>{nearest.item}</Text>
          <Text style={styles.body}>
            {nearest.store} · back by {deadlineISO(nearest)} · {daysLeftLabel(nearest)} · {moneyLabel(nearest.price)}
          </Text>
          <WindowMeter used={windowUsed(nearest)} urgency={urgencyFor(nearest)} />
          <View style={styles.row}>
            <UrgencyPill urgency={urgencyFor(nearest)} detail={daysLeft(nearest) === 0 ? 'today' : undefined} />
            {nearest.demo ? <Badge label="DEMO" /> : null}
          </View>
          <PrimaryButton label="Mark returned, refund received" onPress={() => {
            markReturned(nearest.id);
            recordHistory('Returned ' + nearest.item, 'purchase', moneyLabel(nearest.price) + ' refund from ' + nearest.store);
          }} />
          <GhostButton label="Ask the coach for return steps" onPress={() => router.push('/coach')} />
        </>
      ) : (
        <PrimaryButton label="Add a purchase" onPress={() => router.replace('/purchases')} />
      )}
    </GlassCard>
  );
  const stats = (
    <>
      <View style={styles.statRow}>
        <GlassCard style={styles.statCard}>
          <Text style={styles.statNumber}>{moneyLabel(summary.refunds)}</Text>
          <Text style={styles.cardLabel}>REFUNDS BACK</Text>
        </GlassCard>
        <GlassCard style={styles.statCard}>
          <Text style={styles.statNumber}>{summary.returned}</Text>
          <Text style={styles.cardLabel}>ITEMS RETURNED</Text>
        </GlassCard>
        <GlassCard style={styles.statCard}>
          <Text style={styles.statNumber}>{moneyLabel(summary.expiredMoney)}</Text>
          <Text style={styles.cardLabel}>WINDOW CLOSED</Text>
        </GlassCard>
      </View>
      <SectionTitle>Soonest deadlines</SectionTitle>
      {ordered.length === 0 ? <Text style={styles.body}>Nothing open. Add a purchase on the Purchases tab.</Text> : null}
      {ordered.map((p, i) => (
        <Rise key={p.id} index={i}>
          <TicketCard>
            <View style={styles.rowBetween}>
              <Text style={[type.subtitle, styles.flex]}>{p.item}</Text>
              {p.demo ? <Badge label="DEMO" /> : null}
            </View>
            <Text style={styles.body}>{p.store} · bought {p.purchaseDateISO} · back by {deadlineISO(p)} · {moneyLabel(p.price)}</Text>
            <WindowMeter used={windowUsed(p)} urgency={urgencyFor(p)} />
            <UrgencyPill urgency={urgencyFor(p)} detail={daysLeftLabel(p)} />
          </TicketCard>
        </Rise>
      ))}
      <SectionTitle>Return trip checklist</SectionTitle>
      {trip.length === 0 ? <Text style={styles.body}>No trip needed right now.</Text> : null}
      {trip.map((g) => (
        <GlassCard key={g.store}>
          <Text style={type.subtitle}>{g.store}</Text>
          {g.items.map((p) => (
            <Text key={p.id} style={styles.body} onPress={() => setChecked((c) => ({ ...c, [p.id]: !c[p.id] }))}>
              {checked[p.id] ? '☑ ' : '☐ '}{p.item} · {p.note || 'receipt and box'} · {daysLeftLabel(p)}
            </Text>
          ))}
          <Text style={styles.note}>Tap an item to tick it off as you pack. One trip per store, soonest deadline first.</Text>
        </GlassCard>
      ))}
      {demoActive ? (
        <GhostButton label="Remove the demo purchases" onPress={clearDemo} />
      ) : null}
      <Text style={styles.note}>{DEMO_NOTE}</Text>
    </>
  );
  return (
    <Screen eyebrow="RETURNREADY · TODAY" title="Never miss a return window."
      sub="Every purchase gets a deadline, a days left count, and a clear urgency, so money never stays stuck in a drawer."
      refreshing={refreshing} onRefresh={refresh}>
      {r.twoPane ? (
        <View style={styles.twoPane}>
          <View style={styles.paneMain}>{hero}</View>
          <View style={styles.paneSide}>{stats}</View>
        </View>
      ) : (<>{hero}{stats}</>)}
    </Screen>
  );
}
const styles = StyleSheet.create({
  body: { ...type.body, color: palette.body },
  flex: { flex: 1 },
  cardLabel: { ...type.label, color: palette.coralDeep },
  heroNumber: { ...type.heroNumber, color: palette.ink },
  row: { flexDirection: 'row', gap: 8, alignItems: 'center', flexWrap: 'wrap' },
  rowBetween: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  statRow: { flexDirection: 'row', gap: 12 },
  statCard: { flex: 1 },
  statNumber: { fontFamily: 'Archivo_800ExtraBold', fontSize: 26, lineHeight: 30, color: palette.ink },
  twoPane: { flexDirection: 'row', gap: 20, alignItems: 'flex-start' },
  paneMain: { flex: 1.1 },
  paneSide: { flex: 1, gap: 16 },
  note: { ...type.caption, color: palette.inkLight, lineHeight: 18 },
});
