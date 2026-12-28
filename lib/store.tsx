import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { firebaseConfigured } from './config';
import { auth, db, createUserWithEmailAndPassword, onAuthStateChanged, sendPasswordResetEmail, signInWithEmailAndPassword, signOut as firebaseSignOut, updateProfile, type User } from './firebase';
import { doc, getDoc, setDoc, serverTimestamp } from './firebase';
import { signInWithGoogle } from './google';
import { addDaysISO, todayISO } from './returns';
import type { HistoryEntry, Purchase, PurchaseInput } from './types';

const HISTORY_KEY = 'returnready:history:v1';
const PURCHASES_KEY = 'returnready:purchases:v1';
const HISTORY_LIMIT = 40;
const PURCHASES_LIMIT = 200;

/** Three seeded DEMO purchases, clearly labelled and removable. */
export function demoPurchases(): Purchase[] {
  const now = Date.now();
  const today = todayISO(now);
  const mk = (n: number, rest: Omit<Purchase, 'id' | 'demo' | 'savedAt'>): Purchase => ({
    ...rest, id: 'demo-' + n, demo: true, savedAt: now,
  });
  return [
    mk(1, { item: 'Demo: running shoes, wrong size', store: 'Demo Sports Store', purchaseDateISO: addDaysISO(today, -28) ?? today, windowDays: 30, price: 89, note: 'Tags on, receipt in the box', returned: false, refund: null, returnedAt: null }),
    mk(2, { item: 'Demo: headphones', store: 'Demo Electronics', purchaseDateISO: addDaysISO(today, -6) ?? today, windowDays: 45, price: 149, note: 'Opened once, receipt by email', returned: false, refund: null, returnedAt: null }),
    mk(3, { item: 'Demo: winter jacket', store: 'Demo Clothing Co', purchaseDateISO: addDaysISO(today, -20) ?? today, windowDays: 60, price: 120, note: 'Unopened, gift receipt', returned: true, refund: 120, returnedAt: now - 2 * 86400000 }),
  ];
}

export interface AuthUser { uid: string; name: string | null; email: string | null; photo: string | null; provider: string | null; }
export interface AppState {
  history: HistoryEntry[]; purchases: Purchase[]; demoActive: boolean;
  user: AuthUser | null; authReady: boolean; guest: boolean;
  signIn: () => Promise<void>; signInWithEmail: (e: string, p: string) => Promise<void>;
  signUpWithEmail: (n: string, e: string, p: string) => Promise<void>;
  updateDisplayName: (n: string) => Promise<void>; setAvatarData: (d: string) => Promise<void>;
  sendPasswordReset: () => Promise<void>; resetPasswordForEmail: (e: string) => Promise<void>;
  signOut: () => Promise<void>; continueAsGuest: () => void;
  addPurchase: (input: PurchaseInput) => Purchase; updatePurchase: (id: string, patch: Partial<PurchaseInput>) => void;
  deletePurchase: (id: string) => void; clearDemo: () => void; loadDemo: () => void;
  markReturned: (id: string, refund?: number) => void; reopenPurchase: (id: string) => void;
  recordHistory: (title: string, kind: HistoryEntry['kind'], detail?: string | null) => void;
  clearHistory: () => void;
}
const AppContext = createContext<AppState | null>(null);
function loadJson<T>(raw: string | null): T | null { if (!raw) return null; try { return JSON.parse(raw) as T; } catch { return null; } }
function uid(prefix: string): string { return prefix + '-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8); }
async function upsertProfile(u: User): Promise<void> {
  if (!firebaseConfigured) return;
  try { const ref = doc(db, 'users', u.uid); const snap = await getDoc(ref); const base = { displayName: u.displayName ?? '', email: u.email ?? '', photoURL: u.photoURL ?? '', lastLoginAt: serverTimestamp() }; if (!snap.exists()) await setDoc(ref, { ...base, createdAt: serverTimestamp() }); else await setDoc(ref, base, { merge: true }); } catch { /* best effort */ }
}
export function AppProvider({ children }: { children: React.ReactNode }) {
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  // Purchases persist on device (and under users/{uid} once Firebase
  // is configured). Form and coach selections are per visit and start fresh.
  const [purchases, setPurchases] = useState<Purchase[]>(() => demoPurchases());
  const [user, setUser] = useState<AuthUser | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [guest, setGuest] = useState(false);
  const loadedRef = useRef(false);
  useEffect(() => { void (async () => {
    const [hRaw, pRaw] = await Promise.all([
      AsyncStorage.getItem(HISTORY_KEY), AsyncStorage.getItem(PURCHASES_KEY),
    ]);
    setHistory(loadJson<HistoryEntry[]>(hRaw) ?? []);
    const saved = loadJson<Purchase[]>(pRaw);
    if (saved) setPurchases(saved);
    loadedRef.current = true;
  })(); }, []);
  useEffect(() => { if (!loadedRef.current) return; AsyncStorage.setItem(HISTORY_KEY, JSON.stringify(history)).catch(() => undefined); }, [history]);
  useEffect(() => { if (!loadedRef.current) return; AsyncStorage.setItem(PURCHASES_KEY, JSON.stringify(purchases)).catch(() => undefined); }, [purchases]);
  useEffect(() => {
    let alive = true; void auth.authStateReady().then(() => { if (alive) setAuthReady(true); });
    const unsub = onAuthStateChanged(auth, (u) => {
      if (!u) { setUser(null); return; }
      setUser({ uid: u.uid, name: u.displayName, email: u.email, photo: u.photoURL, provider: u.providerData[0]?.providerId ?? null }); void upsertProfile(u);
      if (!firebaseConfigured) return;
      void (async () => { try { const snap = await getDoc(doc(db, 'users', u.uid)); if (snap.exists()) { const d = snap.data(); setUser((prev) => (prev && prev.uid === u.uid ? { ...prev, name: (d.displayName as string) || prev.name, photo: (d.photoData as string) || prev.photo } : prev)); } } catch { /* keep */ } })();
    });
    return () => { alive = false; unsub(); };
  }, []);
  const signIn = useCallback(async () => { await signInWithGoogle(); }, []);
  const signInWithEmail = useCallback(async (e: string, p: string) => { await signInWithEmailAndPassword(auth, e.trim(), p); }, []);
  const signUpWithEmail = useCallback(async (n: string, e: string, p: string) => { const cred = await createUserWithEmailAndPassword(auth, e.trim(), p); const clean = n.trim(); if (clean) { await updateProfile(cred.user, { displayName: clean }); setUser({ uid: cred.user.uid, name: clean, email: cred.user.email, photo: null, provider: 'password' }); } }, []);
  const updateDisplayName = useCallback(async (n: string) => { const cu = auth.currentUser; if (!cu) return; const clean = n.trim(); await updateProfile(cu, { displayName: clean }); if (firebaseConfigured) await setDoc(doc(db, 'users', cu.uid), { displayName: clean }, { merge: true }); setUser((prev) => (prev ? { ...prev, name: clean } : prev)); }, []);
  const setAvatarData = useCallback(async (d: string) => { const cu = auth.currentUser; if (!cu) return; if (firebaseConfigured) await setDoc(doc(db, 'users', cu.uid), { photoData: d }, { merge: true }); setUser((prev) => (prev ? { ...prev, photo: d } : prev)); }, []);
  const sendPasswordReset = useCallback(async () => { const cu = auth.currentUser; if (!cu?.email) return; await sendPasswordResetEmail(auth, cu.email); }, []);
  const resetPasswordForEmail = useCallback(async (e: string) => { await sendPasswordResetEmail(auth, e.trim()); }, []);
  const signOut = useCallback(async () => { await firebaseSignOut(auth); setGuest(false); }, []);
  const continueAsGuest = useCallback(() => { setGuest(true); }, []);
  const recordHistory = useCallback((title: string, kind: HistoryEntry['kind'], detail: string | null = null) => {
    setHistory((prev) => [{ id: uid('h'), at: Date.now(), title, kind, detail }, ...prev].slice(0, HISTORY_LIMIT));
  }, []);
  const addPurchase = useCallback((input: PurchaseInput): Purchase => {
    const purchase: Purchase = { ...input, id: uid('p'), savedAt: Date.now(), returned: false, refund: null, returnedAt: null };
    setPurchases((prev) => [purchase, ...prev].slice(0, PURCHASES_LIMIT));
    return purchase;
  }, []);
  const updatePurchase = useCallback((id: string, patch: Partial<PurchaseInput>) => {
    setPurchases((prev) => prev.map((p) => (p.id === id ? { ...p, ...patch } : p)));
  }, []);
  const deletePurchase = useCallback((id: string) => { setPurchases((prev) => prev.filter((p) => p.id !== id)); }, []);
  const markReturned = useCallback((id: string, refund?: number) => {
    setPurchases((prev) => prev.map((p) => (p.id === id ? { ...p, returned: true, refund: refund ?? p.price, returnedAt: Date.now() } : p)));
  }, []);
  const reopenPurchase = useCallback((id: string) => {
    setPurchases((prev) => prev.map((p) => (p.id === id ? { ...p, returned: false, refund: null, returnedAt: null } : p)));
  }, []);
  const clearDemo = useCallback(() => { setPurchases((prev) => prev.filter((p) => !p.demo)); }, []);
  const loadDemo = useCallback(() => {
    setPurchases((prev) => [...demoPurchases(), ...prev.filter((p) => !p.demo)]);
  }, []);
  const clearHistory = useCallback(() => setHistory([]), []);
  const demoActive = purchases.some((p) => p.demo);
  const value: AppState = useMemo(() => ({ history, purchases, demoActive, user, authReady, guest, signIn, signInWithEmail, signUpWithEmail, updateDisplayName, setAvatarData, sendPasswordReset, resetPasswordForEmail, signOut, continueAsGuest, addPurchase, updatePurchase, deletePurchase, clearDemo, loadDemo, markReturned, reopenPurchase, recordHistory, clearHistory }), [history, purchases, demoActive, user, authReady, guest, signIn, signInWithEmail, signUpWithEmail, updateDisplayName, setAvatarData, sendPasswordReset, resetPasswordForEmail, signOut, continueAsGuest, addPurchase, updatePurchase, deletePurchase, clearDemo, loadDemo, markReturned, reopenPurchase, recordHistory, clearHistory]);
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}
export function useApp(): AppState { const ctx = useContext(AppContext); if (!ctx) throw new Error('useApp must be used inside AppProvider'); return ctx; }
