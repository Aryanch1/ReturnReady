import React from 'react';
import { StyleSheet, Text } from 'react-native';
import { GlassCard, Screen, SectionTitle } from '@/components/ui';
import { palette, type } from '@/lib/theme';
import { DISCLAIMER } from '@/lib/types';

const FAQS: [string, string][] = [
  ['How is the deadline worked out?', 'The deadline is your purchase date plus the return window in days. Bought on the 1st with a 30 day window means the last return day is the 31st. Days left counts whole days from today to that deadline.'],
  ['What do safe, soon, urgent and expired mean?', 'Safe means more than 7 days left. Soon means 3 to 7 days. Urgent means 2 days or less, including the last day today. Expired means the deadline has passed; some stores still help, so it can be worth asking politely.'],
  ['What is money at risk?', 'The total price of open purchases still inside their window. It is the amount you can still recover by returning on time. Money whose window closed is shown separately on the Today screen.'],
  ['What should I bring for a return?', 'The item with tags and packaging where you have them, the receipt or order email, the card you paid with, and photo ID in case the store asks. The return trip checklist groups items by store so one trip covers everything.'],
  ['Are the demo purchases real?', 'No. Three clearly labelled DEMO purchases show the money at risk hero, urgency pills, and refund total on first open. Remove them from the Today or Profile screen whenever you like.'],
];

export default function HelpScreen() {
  return (
    <Screen eyebrow="RETURNREADY · HELP" title="Help and notes" sub="How deadlines, urgency, money at risk, and refunds work.">
      {FAQS.map(([q, a]) => (
        <GlassCard key={q}>
          <Text style={type.subtitle}>{q}</Text>
          <Text style={styles.body}>{a}</Text>
        </GlassCard>
      ))}
      <SectionTitle>Good to know</SectionTitle>
      <GlassCard>
        <Text style={styles.body}>{DISCLAIMER}</Text>
      </GlassCard>
    </Screen>
  );
}
const styles = StyleSheet.create({
  body: { ...type.body, color: palette.body },
});
