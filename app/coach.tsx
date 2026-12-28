import React, { useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Badge, BouncingDots, Chip, Field, GlassCard, PrimaryButton, Screen, SectionTitle } from '@/components/ui';
import { coachAnswer, coachMessage } from '@/lib/ai';
import { daysLeftLabel, deadlineISO, nearestDeadline } from '@/lib/returns';
import { useApp } from '@/lib/store';
import { palette, type } from '@/lib/theme';
import { COACH_KINDS, DEMO_NOTE, type CoachKind, type CoachResult } from '@/lib/types';

/** Coach selections start fresh every visit; results land in history. */
export default function CoachScreen() {
  const { purchases, recordHistory } = useApp();
  const purchase = useMemo(() => nearestDeadline(purchases) ?? purchases[0] ?? null, [purchases]);
  const [kind, setKind] = useState<CoachKind>('steps');
  const [note, setNote] = useState('');
  const [question, setQuestion] = useState('');
  const [result, setResult] = useState<CoachResult | null>(null);
  const [answer, setAnswer] = useState<{ text: string; source: 'live' | 'demo' } | null>(null);
  const [busy, setBusy] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const refresh = () => { setRefreshing(true); setTimeout(() => setRefreshing(false), 650); };
  const run = async () => {
    if (!purchase) return;
    setBusy(true);
    try {
      const out = await coachMessage(kind, purchase, note, purchases);
      setResult(out);
      recordHistory('Coach: ' + purchase.item, 'coach', out.message.slice(0, 120));
    } finally { setBusy(false); }
  };
  const ask = async () => {
    if (!purchase || !question.trim()) return;
    setBusy(true);
    try { setAnswer(await coachAnswer(question.trim(), purchase)); } finally { setBusy(false); }
  };
  return (
    <Screen eyebrow="RETURNREADY · COACH" title="Return steps, in plain words."
      sub="The coach turns your nearest deadline into clear steps, a polite store message, or a one trip checklist."
      refreshing={refreshing} onRefresh={refresh}>
      {purchase ? (
        <GlassCard>
          <Text style={styles.cardLabel}>NEAREST DEADLINE</Text>
          <Text style={type.subtitle}>{purchase.item}</Text>
          <Text style={styles.body}>{purchase.store} · back by {deadlineISO(purchase)} · {daysLeftLabel(purchase)}</Text>
          <View style={styles.chipRow}>
            {COACH_KINDS.map((k) => (
              <Chip key={k.id} label={k.label} selected={kind === k.id} onPress={() => setKind(k.id)} />
            ))}
          </View>
          <Field label="Anything to add (optional)" placeholder="Receipt is by email" value={note} onChangeText={setNote} />
          {busy ? <BouncingDots /> : <PrimaryButton label="Write my return plan" onPress={() => void run()} />}
        </GlassCard>
      ) : (
        <GlassCard>
          <Text style={styles.body}>Add a purchase first, then the coach can write its return steps.</Text>
        </GlassCard>
      )}
      {result ? (
        <GlassCard>
          <Badge label={result.source === 'live' ? 'LIVE' : 'DEMO'} tone={result.source === 'live' ? 'live' : 'demo'} />
          <Text style={styles.body}>{result.message}</Text>
          {result.tips.map((tip) => <Text key={tip} style={styles.tip}>· {tip}</Text>)}
        </GlassCard>
      ) : null}
      <SectionTitle>Ask a question</SectionTitle>
      <GlassCard>
        <Field label="Question" placeholder="What if I lost the receipt?" value={question} onChangeText={setQuestion} />
        {busy ? <BouncingDots /> : <PrimaryButton label="Ask" tone="ink" onPress={() => void ask()} />}
        {answer ? (
          <>
            <Badge label={answer.source === 'live' ? 'LIVE' : 'DEMO'} tone={answer.source === 'live' ? 'live' : 'demo'} />
            <Text style={styles.body}>{answer.text}</Text>
          </>
        ) : null}
      </GlassCard>
      <Text style={styles.note}>{DEMO_NOTE}</Text>
    </Screen>
  );
}
const styles = StyleSheet.create({
  body: { ...type.body, color: palette.body },
  tip: { ...type.body, color: palette.inkSoft },
  cardLabel: { ...type.label, color: palette.coralDeep },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  note: { ...type.caption, color: palette.inkLight, lineHeight: 18 },
});
