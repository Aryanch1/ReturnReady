import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { usePathname, useRouter } from 'expo-router';
import React, { useEffect } from 'react';
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, TextInput, View, type TextInputProps, type ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withDelay, withRepeat, withSpring, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { TicketMark } from '@/lib/icons';
import { font, palette, radii, shadows, type, useResponsive } from '@/lib/theme';
import type { Urgency } from '@/lib/returns';

/** Two-layer frosted glass: outer view carries background + shadow, inner overflow:hidden view clips the BlurView. A bare BlurView paints a hard plate on Android. */
export function GlassCard({ children, style }: { children: React.ReactNode; style?: ViewStyle }) {
  return (
    <View style={[styles.glassOuter, style]}>
      <View style={styles.glassClip}>
        <BlurView intensity={36} tint="light" style={StyleSheet.absoluteFill} />
        <View style={styles.glassInner}>{children}</View>
      </View>
    </View>
  );
}
/**
 * House card: a return ticket stub. Cream surface, coral tear strip
 * down the right edge, perforated dashed line with notch circles
 * punched at both ends, like a receipt stub about to be torn off.
 */
export function TicketCard({ children, style, highlight }: { children: React.ReactNode; style?: ViewStyle; highlight?: boolean }) {
  return (
    <View style={styles.ticketWrap}>
      <View style={styles.ticketUnder} />
      <View style={[styles.ticketCard, shadows.float, highlight ? styles.ticketHighlight : null, style]}>
        {children}
        <View style={styles.perforation} pointerEvents="none">
          <View style={styles.notchTop} />
          <View style={styles.dashLine} />
          <View style={styles.notchBottom} />
        </View>
        <View style={styles.ticketStrip} pointerEvents="none" />
      </View>
    </View>
  );
}
export function PrimaryButton({ label, onPress, disabled, tone = 'coral' }: { label: string; onPress: () => void; disabled?: boolean; tone?: 'coral' | 'ink' }) {
  const scale = useSharedValue(1);
  const animated = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  const colors = tone === 'ink' ? [palette.ink, '#000000'] as const : [palette.coral, palette.coralDeep] as const;
  return (
    <Animated.View style={[animated, { opacity: disabled ? 0.55 : 1 }]}>
      <Pressable onPress={() => { void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); onPress(); }}
        onPressIn={() => { scale.value = withSpring(0.95, { damping: 12, stiffness: 300 }); }}
        onPressOut={() => { scale.value = withSpring(1, { damping: 10, stiffness: 260 }); }}
        disabled={disabled} accessibilityRole="button">
        <LinearGradient colors={colors} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
          style={[styles.primaryButton, shadows.glow]}>
          <Text style={styles.primaryButtonText}>{label}</Text>
        </LinearGradient>
      </Pressable>
    </Animated.View>
  );
}
export function GhostButton({ label, onPress }: { label: string; onPress: () => void }) {
  const scale = useSharedValue(1);
  const animated = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  return (
    <Animated.View style={animated}>
      <Pressable onPress={onPress}
        onPressIn={() => { scale.value = withSpring(0.95, { damping: 12, stiffness: 300 }); }}
        onPressOut={() => { scale.value = withSpring(1, { damping: 10, stiffness: 260 }); }}
        accessibilityRole="button" style={styles.ghostButton}>
        <Text style={styles.ghostButtonText}>{label}</Text>
      </Pressable>
    </Animated.View>
  );
}
export function Chip({ label, icon, selected, onPress, danger }: { label: string; icon?: string; selected: boolean; onPress: () => void; danger?: boolean }) {
  const scale = useSharedValue(1);
  const animated = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  const selectedStyle = danger ? styles.chipDanger : styles.chipSelected;
  return (
    <Animated.View style={animated}>
      <Pressable onPress={() => { scale.value = withSpring(1.1, { damping: 8, stiffness: 400 }, () => { scale.value = withSpring(1, { damping: 10, stiffness: 300 }); }); void Haptics.selectionAsync(); onPress(); }}
        accessibilityRole="button" accessibilityState={{ selected }}
        style={[styles.chip, selected ? selectedStyle : styles.chipPlain]}>
        {icon ? <Ionicons name={icon as never} size={17} color={selected ? '#FFFFFF' : palette.ink} /> : null}
        <Text style={[styles.chipText, selected ? styles.chipTextSelected : styles.chipTextPlain]}>{label}</Text>
      </Pressable>
    </Animated.View>
  );
}
export function Field({ label, ...props }: { label: string } & TextInputProps) {
  return (
    <View style={styles.fieldWrap}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput placeholderTextColor={palette.inkLight} style={styles.fieldInput} {...props} />
    </View>
  );
}
export function Stepper({ label, value, unit, step = 1, min = 0, max = 100, onChange, format }: {
  label: string; value: number; unit: string; step?: number; min?: number; max?: number; onChange: (v: number) => void; format?: (v: number) => string;
}) {
  const bump = (d: number) => { void Haptics.selectionAsync(); onChange(Math.round(Math.max(min, Math.min(max, value + d)) * 100) / 100); };
  return (
    <View style={styles.stepperWrap}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <View style={styles.stepperRow}>
        <Pressable accessibilityRole="button" accessibilityLabel={'Less ' + label} onPress={() => bump(-step)} style={styles.stepBtn}>
          <Ionicons name="remove" size={20} color={palette.ink} />
        </Pressable>
        <Text style={styles.stepValue}>{format ? format(value) : value}<Text style={styles.stepUnit}> {unit}</Text></Text>
        <Pressable accessibilityRole="button" accessibilityLabel={'More ' + label} onPress={() => bump(step)} style={styles.stepBtn}>
          <Ionicons name="add" size={20} color={palette.ink} />
        </Pressable>
      </View>
    </View>
  );
}
export function SectionTitle({ children }: { children: string }) {
  return <Text style={styles.sectionTitle}>{children}</Text>;
}
export function Badge({ label, tone = 'demo' }: { label: string; tone?: 'demo' | 'live' }) {
  return <View style={[styles.badge, tone === 'live' ? styles.badgeLive : styles.badgeDemo]}><Text style={styles.badgeText}>{label}</Text></View>;
}
const URGENCY_STYLE: Record<Urgency, { bg: string; fg: string; icon: string; label: string }> = {
  safe: { bg: palette.okSoft, fg: palette.ok, icon: 'checkmark-circle', label: 'Safe' },
  soon: { bg: palette.warnSoft, fg: palette.warn, icon: 'time-outline', label: 'Soon' },
  urgent: { bg: palette.urgentSoft, fg: palette.urgent, icon: 'alert-circle', label: 'Urgent' },
  expired: { bg: palette.errorSoft, fg: palette.error, icon: 'close-circle', label: 'Expired' },
  returned: { bg: palette.coralSoft, fg: palette.coralDeep, icon: 'arrow-undo-circle', label: 'Returned' },
};
export function UrgencyPill({ urgency, detail }: { urgency: Urgency; detail?: string }) {
  const s = URGENCY_STYLE[urgency];
  return (
    <View style={[styles.urgencyPill, { backgroundColor: s.bg }]}>
      <Ionicons name={s.icon as never} size={16} color={s.fg} />
      <Text style={[styles.urgencyText, { color: s.fg }]}>{detail ? s.label + ' · ' + detail : s.label}</Text>
    </View>
  );
}
/** Window-used meter: coral fill over a cream track, like ink draining off a stub. */
export function WindowMeter({ used, urgency }: { used: number; urgency: Urgency }) {
  const pct = Math.max(2, Math.min(100, Math.round(used * 100)));
  const color = urgency === 'expired' ? palette.error : urgency === 'urgent' ? palette.urgent : urgency === 'soon' ? palette.warn : palette.ok;
  return (
    <View style={styles.meterTrack} accessibilityLabel={'Return window ' + pct + ' percent used'}>
      <View style={[styles.meterFill, { width: (pct + '%') as never, backgroundColor: color }]} />
    </View>
  );
}
export function Rise({ index = 0, children, style }: { index?: number; children: React.ReactNode; style?: ViewStyle }) {
  const t = useSharedValue(0);
  useEffect(() => { t.value = withDelay(index * 70, withSpring(1, { damping: 16, stiffness: 180 })); }, [index, t]);
  const animated = useAnimatedStyle(() => ({ opacity: t.value, transform: [{ translateY: (1 - t.value) * 18 }] }));
  return <Animated.View style={[animated, style]}>{children}</Animated.View>;
}
/**
 * Custom refresh motif: a receipt stub that tears along its
 * perforation and re-forms, scrubbed by the pull on native and by
 * the header button on web. Native pull uses RefreshControl with
 * the same coral tint.
 */
export function ReceiptRefresh({ active, onPress }: { active: boolean; onPress?: () => void }) {
  const t = useSharedValue(0.2);
  useEffect(() => {
    if (active) t.value = withRepeat(withTiming(1, { duration: 700 }), -1, true);
    else t.value = withSpring(0.2, { damping: 14, stiffness: 160 });
  }, [active, t]);
  const tear = useAnimatedStyle(() => ({
    opacity: 0.35 + t.value * 0.65,
    transform: [{ translateY: -t.value * 3 }, { rotate: (t.value * -6) + 'deg' }, { scale: 0.9 + t.value * 0.18 }],
  }));
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel="Refresh your return deadlines" style={styles.refreshBtn}>
      <View style={styles.refreshWell}>
        <Animated.View style={tear}>
          <Ionicons name="receipt-outline" size={24} color={palette.coralDeep} />
        </Animated.View>
      </View>
    </Pressable>
  );
}
const TABS: { href: string; label: string; icon: string }[] = [
  { href: '/', label: 'Today', icon: 'today-outline' },
  { href: '/purchases', label: 'Purchases', icon: 'bag-handle-outline' },
  { href: '/history', label: 'History', icon: 'time-outline' },
  { href: '/settings', label: 'Profile', icon: 'person-circle-outline' },
];
function isActive(pathname: string, href: string): boolean {
  return pathname === href || (href === '/' && pathname === '/index');
}
/** Top segmented tabs: Today, Purchases, History, Profile. */
export function TopTabs() {
  const router = useRouter(); const pathname = usePathname();
  return (
    <View style={styles.segments} accessibilityRole="tablist">
      {TABS.map((t) => {
        const active = isActive(pathname, t.href);
        return (
          <Pressable key={t.href} accessibilityRole="tab" accessibilityState={{ selected: active }}
            onPress={() => { void Haptics.selectionAsync(); router.replace(t.href as never); }}
            style={[styles.segment, active ? styles.segmentActive : null]}>
            <Ionicons name={t.icon as never} size={17} color={active ? '#FFFFFF' : palette.inkSoft} />
            <Text style={[styles.segmentText, active ? styles.segmentTextActive : null]}>{t.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}
/** ReturnReady screen: header, top segmented tabs, two pane content on wide. */
export function Screen({ eyebrow, title, sub, children, refreshing, onRefresh, hideTabs }: {
  eyebrow: string; title: string; sub?: string; children: React.ReactNode;
  refreshing?: boolean; onRefresh?: () => void; hideTabs?: boolean;
}) {
  const insets = useSafeAreaInsets(); const r = useResponsive();
  return (
    <LinearGradient colors={['#FFF6EC', '#FBEEDC', '#FBE3D8']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.screen}>
      <View style={{ flex: 1 }}>
        <View style={[styles.header, { paddingTop: insets.top + 14, paddingHorizontal: r.pad }]}>
          <View style={[styles.headerInner, { maxWidth: r.contentMaxWidth }]}>
            <View style={styles.headerRow}>
              <TicketMark size={46} fill={0.7} />
              <View style={{ flex: 1 }}>
                <Text style={styles.eyebrow}>{eyebrow}</Text>
                <Text style={[r.display, styles.headerTitle]}>{title}</Text>
              </View>
              {onRefresh ? <ReceiptRefresh active={!!refreshing} onPress={onRefresh} /> : null}
            </View>
            {sub ? <Text style={styles.headerSub}>{sub}</Text> : null}
            {hideTabs ? null : <TopTabs />}
          </View>
        </View>
        <ScrollView contentContainerStyle={[styles.body, { paddingHorizontal: r.pad, paddingBottom: 34 }]}
          showsVerticalScrollIndicator={false}
          refreshControl={onRefresh ? <RefreshControl refreshing={!!refreshing} onRefresh={onRefresh} tintColor={palette.coralDeep} colors={[palette.coral, palette.ink]} /> : undefined}>
          <View style={{ maxWidth: r.contentMaxWidth, width: '100%', alignSelf: 'center', gap: 16 }}>{children}</View>
        </ScrollView>
      </View>
    </LinearGradient>
  );
}
export function ScreenShell({ children }: { children: React.ReactNode }) {
  return (
    <LinearGradient colors={['#FFF6EC', '#FBEEDC', '#FBE3D8']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.screen}>
      <View style={{ flex: 1 }}>
        <View style={{ flex: 1 }}>{children}</View>
      </View>
    </LinearGradient>
  );
}
export function HubHeader({ title }: { title: string; current?: string }) {
  return (
    <View style={styles.hubHeader}>
      <Text style={styles.eyebrow}>RETURNREADY</Text>
      <Text style={[type.title, styles.headerTitle]}>{title}</Text>
    </View>
  );
}
export function BouncingDots() {
  const t = useSharedValue(0);
  useEffect(() => { t.value = withRepeat(withTiming(1, { duration: 600 }), -1, true); }, [t]);
  const animated = useAnimatedStyle(() => ({ opacity: 0.35 + t.value * 0.65, transform: [{ translateY: -t.value * 4 }] }));
  return (
    <View style={styles.dots}>
      {[0, 1, 2].map((i) => <Animated.View key={i} style={[styles.dot, animated]} />)}
    </View>
  );
}
const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: palette.cream },
  header: { paddingBottom: 6 },
  headerInner: { width: '100%', alignSelf: 'center' },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  eyebrow: { ...type.label, color: palette.coralDeep, marginBottom: 4 },
  headerTitle: { color: palette.ink },
  headerSub: { ...type.body, color: palette.inkSoft, marginTop: 8, maxWidth: 640 },
  body: { paddingTop: 14 },
  segments: { flexDirection: 'row', backgroundColor: 'rgba(255,253,249,0.85)', borderWidth: 1.5, borderColor: palette.line, borderRadius: 999, padding: 4, marginTop: 14, gap: 4 },
  segment: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, minHeight: 46, borderRadius: 999, paddingHorizontal: 6 },
  segmentActive: { backgroundColor: palette.coral, ...shadows.glow },
  segmentText: { fontSize: 13, fontWeight: '700', color: palette.inkSoft },
  segmentTextActive: { color: '#FFFFFF' },
  glassOuter: { borderRadius: radii.card, backgroundColor: palette.glass, ...shadows.card },
  glassClip: { borderRadius: radii.card, overflow: 'hidden', borderWidth: 1, borderColor: 'rgba(255,255,255,0.85)' },
  glassInner: { padding: 20, gap: 10 },
  ticketWrap: { position: 'relative' },
  ticketUnder: { position: 'absolute', left: 12, right: -4, bottom: -7, top: 12, borderRadius: radii.card, backgroundColor: palette.coralSoft, opacity: 0.95 },
  ticketCard: { backgroundColor: palette.surface, borderRadius: radii.card, borderWidth: 1.5, borderColor: palette.line, padding: 20, paddingRight: 52, gap: 8, overflow: 'hidden' },
  ticketHighlight: { borderColor: palette.coral, borderWidth: 3 },
  perforation: { position: 'absolute', right: 34, top: 0, bottom: 0, width: 18, alignItems: 'center' },
  dashLine: { flex: 1, borderLeftWidth: 2, borderStyle: 'dashed', borderLeftColor: 'rgba(228,87,46,0.55)' },
  notchTop: { width: 18, height: 18, borderRadius: 9, backgroundColor: palette.cream, borderWidth: 1.5, borderColor: palette.line, marginTop: -10 },
  notchBottom: { width: 18, height: 18, borderRadius: 9, backgroundColor: palette.cream, borderWidth: 1.5, borderColor: palette.line, marginBottom: -10 },
  ticketStrip: { position: 'absolute', right: 0, top: 0, bottom: 0, width: 16, backgroundColor: palette.coral },
  primaryButton: { minHeight: 56, borderRadius: 999, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 24, borderWidth: 1, borderColor: 'rgba(255,255,255,0.5)' },
  primaryButtonText: { fontFamily: font.bold, fontSize: 16, color: '#FFFFFF' },
  ghostButton: { minHeight: 52, borderRadius: 999, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 22, backgroundColor: palette.glassStrong, borderWidth: 1.5, borderColor: palette.line },
  ghostButtonText: { fontWeight: '700', fontSize: 15, color: palette.ink },
  chip: { minHeight: 46, borderRadius: 999, paddingHorizontal: 16, flexDirection: 'row', gap: 7, alignItems: 'center', justifyContent: 'center', borderWidth: 1.5 },
  chipPlain: { backgroundColor: palette.surface, borderColor: palette.line },
  chipSelected: { backgroundColor: palette.coral, borderColor: palette.coral },
  chipDanger: { backgroundColor: palette.coralDeep, borderColor: palette.coralDeep },
  chipText: { fontWeight: '700', fontSize: 14 },
  chipTextPlain: { color: palette.ink },
  chipTextSelected: { color: '#FFFFFF' },
  fieldWrap: { gap: 6 },
  fieldLabel: { ...type.label, color: palette.inkSoft },
  fieldInput: { minHeight: 54, borderRadius: radii.input, borderWidth: 1.5, borderColor: palette.line, backgroundColor: palette.surface, paddingHorizontal: 14, fontSize: 16, color: palette.ink },
  stepperWrap: { gap: 6, flex: 1, minWidth: 150 },
  stepperRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: palette.surface, borderWidth: 1.5, borderColor: palette.line, borderRadius: radii.input, paddingHorizontal: 8, minHeight: 54 },
  stepBtn: { width: 44, height: 44, borderRadius: 999, backgroundColor: palette.coralSoft, alignItems: 'center', justifyContent: 'center' },
  stepValue: { fontFamily: font.display, fontSize: 20, color: palette.ink },
  stepUnit: { fontFamily: font.bold, fontSize: 12, color: palette.inkSoft },
  sectionTitle: { ...type.title, color: palette.ink, marginTop: 8 },
  badge: { alignSelf: 'flex-start', borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4 },
  badgeDemo: { backgroundColor: palette.warnSoft },
  badgeLive: { backgroundColor: palette.okSoft },
  badgeText: { fontSize: 11, fontWeight: '800', letterSpacing: 1, color: palette.ink },
  urgencyPill: { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 7, borderRadius: 999, paddingHorizontal: 14, paddingVertical: 8 },
  urgencyText: { fontFamily: font.bold, fontSize: 14, letterSpacing: 0.4 },
  meterTrack: { height: 8, borderRadius: 999, backgroundColor: palette.creamDeep, overflow: 'hidden' },
  meterFill: { height: 8, borderRadius: 999 },
  refreshBtn: { minWidth: 52, minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  refreshWell: { width: 48, height: 48, borderRadius: 999, backgroundColor: 'rgba(255,253,249,0.85)', borderWidth: 1, borderColor: palette.line, alignItems: 'center', justifyContent: 'center' },
  hubHeader: { paddingTop: 10, paddingBottom: 8 },
  dots: { flexDirection: 'row', gap: 6, alignItems: 'center', justifyContent: 'center', paddingVertical: 8 },
  dot: { width: 9, height: 9, borderRadius: 5, backgroundColor: palette.coral },
});
