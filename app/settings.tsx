import * as ImageManipulator from 'expo-image-manipulator';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';

import { Field, GhostButton, GlassCard, PrimaryButton, Screen, SectionTitle } from '@/components/ui';
import { appName, appVersion, firebaseConfigured } from '@/lib/config';
import { firebaseStatusMessage } from '@/lib/firebase';
import { useApp } from '@/lib/store';
import { palette, type } from '@/lib/theme';
import { DISCLAIMER } from '@/lib/types';

export default function SettingsScreen() {
  const router = useRouter();
  const { user, guest, updateDisplayName, setAvatarData, sendPasswordReset, signOut, history, purchases, clearHistory, clearDemo, loadDemo, demoActive } = useApp();
  const [name, setName] = useState(user?.name ?? '');
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const saveProfile = async () => {
    setError(null); setMessage(null);
    try {
      if (name.trim() && name.trim() !== user?.name) await updateDisplayName(name.trim());
      setMessage('Saved. Your profile above is updated.');
    } catch { setError('Could not save. Try again.'); }
  };
  const pickPhoto = async () => {
    if (!user) return;
    const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsEditing: true, aspect: [1, 1], quality: 0.7 });
    if (result.canceled || !result.assets[0]) return;
    const resized = await ImageManipulator.manipulateAsync(result.assets[0].uri, [{ resize: { width: 256 } }], { compress: 0.7, format: ImageManipulator.SaveFormat.JPEG, base64: true });
    if (resized.base64) { await setAvatarData(`data:image/jpeg;base64,${resized.base64}`); setMessage('Profile picture updated. See it above.'); }
  };
  const resetPassword = async () => {
    setError(null); setMessage(null);
    try { await sendPasswordReset(); setMessage('Password reset email sent. Check your inbox.'); }
    catch { setError('Could not send the reset email. Try again.'); }
  };

  return (
    <Screen eyebrow="RETURNREADY · PROFILE" title="Your profile" sub="Account, demo data, history, and help in one place.">
      {user ? (
        <GlassCard>
          <Text style={type.subtitle}>Your profile</Text>
          {user.photo ? <Image source={{ uri: user.photo }} style={styles.avatar} /> : null}
          <Text style={styles.body}>Signed in as {user.email ?? 'your account'}</Text>
          <Text style={styles.body}>Sign in method: {user.provider === 'google.com' ? 'Google' : user.provider === 'password' ? 'Email and password' : user.provider ?? 'Account'}</Text>
          <Field label="Display name" value={name} onChangeText={setName} placeholder="Your name" autoCapitalize="words" />
          <PrimaryButton label="Save profile" onPress={() => void saveProfile()} />
          <GhostButton label="Change profile picture" onPress={() => void pickPhoto()} />
          {user.provider === 'password' ? <GhostButton label="Send password reset email" onPress={() => void resetPassword()} /> : null}
          <GhostButton label="Sign out" onPress={() => { void signOut(); }} />
        </GlassCard>
      ) : (
        <GlassCard>
          <Text style={type.subtitle}>{guest ? 'You are browsing as a guest' : 'Your account'}</Text>
          <Text style={styles.body}>{firebaseConfigured ? 'Sign in to sync your purchases across devices.' : firebaseStatusMessage()}</Text>
          <PrimaryButton label="Go to sign in" onPress={() => router.replace('/welcome')} />
        </GlassCard>
      )}
      {message ? <Text style={styles.message}>{message}</Text> : null}
      {error ? <Text style={styles.error}>{error}</Text> : null}

      <GlassCard>
        <Text style={type.subtitle}>Your purchases</Text>
        <Text style={styles.body}>Form and coach selections start fresh every visit, while your purchases ({purchases.length}) and past plans are kept for one tap reuse.</Text>
        <GhostButton label="Open Today" onPress={() => router.replace('/')} />
        <GhostButton label="Open Purchases" onPress={() => router.replace('/purchases')} />
        <GhostButton label="Ask the coach" onPress={() => router.push('/coach')} />
        {demoActive
          ? <GhostButton label="Clear demo purchases" onPress={() => { clearDemo(); setMessage('Demo purchases cleared.'); }} />
          : <GhostButton label="Load demo purchases" onPress={() => { loadDemo(); setMessage('Demo purchases loaded on the Today screen.'); }} />}
        <Text style={styles.body}>{DISCLAIMER}</Text>
      </GlassCard>

      <SectionTitle>History</SectionTitle>
      <GlassCard>
        {history.length === 0 ? <Text style={styles.body}>No history yet. Coach plans and added purchases will appear here for one tap reuse.</Text> : history.map((h) => (
          <View key={h.id} style={styles.histRow}>
            <Text style={[styles.body, { flex: 1 }]}>{h.title}</Text>
          </View>
        ))}
        <GhostButton label="Clear history" onPress={() => { clearHistory(); setMessage('History cleared.'); }} />
      </GlassCard>

      <GlassCard>
        <Text style={type.subtitle}>Help and about</Text>
        <Text style={styles.body}>{appName} version {appVersion}. A return window tracker: deadlines, days left, urgency, money at risk, a return trip checklist, refund totals, and a coach that writes plain words return steps.</Text>
        <Text style={styles.body}>{DISCLAIMER}</Text>
        <GhostButton label="Help" onPress={() => router.push('/help')} />
      </GlassCard>
    </Screen>
  );
}

const styles = StyleSheet.create({
  body: { ...type.body, color: palette.body, marginTop: 6 },
  avatar: { width: 72, height: 72, borderRadius: 36, marginTop: 10 },
  message: { ...type.bodyStrong, color: palette.ok, marginTop: 12 },
  error: { ...type.bodyStrong, color: palette.error, marginTop: 12 },
  histRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 10, minHeight: 44 },
});
