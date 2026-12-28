import { useWindowDimensions } from 'react-native';
/**
 * ReturnReady design tokens.
 * Identity: "the return ticket stub". Warm cream #FFF6EC ground,
 * coral red #E4572E theme color, ink #1E1B16 text, Archivo display
 * type, ticket-stub cards with a perforated tear edge, a data hero
 * (money at risk plus nearest deadline), and top segmented tabs
 * (Today, Purchases, History, Profile).
 */
export const palette = {
  coral: '#E4572E', coralDeep: '#B73E1B', coralSoft: '#FBE3D8',
  cream: '#FFF6EC', creamDeep: '#F7E8D4',
  surface: '#FFFDF9', surfaceSoft: '#FBEEDC',
  ink: '#1E1B16', inkSoft: '#5C554A', inkLight: '#9A8F7E',
  body: '#3D382F', line: 'rgba(30, 27, 22, 0.16)',
  ok: '#1E7A4C', okSoft: '#DDF0E4',
  warn: '#9A6B14', warnSoft: '#FBEED3',
  urgent: '#C2410C', urgentSoft: '#FDE3D3',
  error: '#B3261E', errorSoft: '#FBE3E0',
  glass: 'rgba(255, 253, 249, 0.86)', glassStrong: 'rgba(255, 253, 249, 0.97)',
} as const;
export const spacing = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32, xxl: 48 } as const;
export const radii = { sm: 10, md: 16, card: 28, sheet: 36, pill: 999, input: 16 } as const;
export const font = { display: 'Archivo_800ExtraBold', displayHeavy: 'Archivo_800ExtraBold', bold: 'Archivo_700Bold' } as const;
export const type = {
  display: { fontFamily: font.display, fontSize: 36, lineHeight: 40, letterSpacing: -0.5 },
  displayWide: { fontFamily: font.display, fontSize: 50, lineHeight: 54, letterSpacing: -0.8 },
  heroNumber: { fontFamily: font.display, fontSize: 58, lineHeight: 60, letterSpacing: -1.2 },
  title: { fontFamily: font.display, fontSize: 23, lineHeight: 28, letterSpacing: -0.3 },
  subtitle: { fontSize: 17, lineHeight: 24, fontWeight: '700' as const },
  body: { fontSize: 15, lineHeight: 22, fontWeight: '400' as const },
  bodyStrong: { fontSize: 15, lineHeight: 22, fontWeight: '700' as const },
  caption: { fontSize: 12, lineHeight: 16, fontWeight: '600' as const, letterSpacing: 0.6 },
  label: { fontSize: 11, lineHeight: 14, fontWeight: '700' as const, letterSpacing: 1.2 },
} as const;
export const shadows = {
  card: { shadowColor: '#1E1B16', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.13, shadowRadius: 22, elevation: 6 },
  glow: { shadowColor: '#E4572E', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.42, shadowRadius: 18, elevation: 8 },
  float: { shadowColor: '#1E1B16', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.11, shadowRadius: 12, elevation: 3 },
} as const;
export type Breakpoint = 'compact' | 'medium' | 'wide' | 'desktop';
export interface Responsive { breakpoint: Breakpoint; width: number; contentMaxWidth: number; pad: number; columns: number; twoPane: boolean; rail: boolean; display: typeof type.display | typeof type.displayWide; }
/** Breakpoints cover 360/390/430 phones, 600 foldable folded, 840 tablet/unfolded (two pane), 1024 and 1440 desktop. Top segmented tabs at every size. */
export function useResponsive(): Responsive {
  const { width } = useWindowDimensions();
  if (width < 600) return { breakpoint: 'compact', width, contentMaxWidth: width, pad: 18, columns: 2, twoPane: false, rail: false, display: type.display };
  if (width < 840) return { breakpoint: 'medium', width, contentMaxWidth: 680, pad: 24, columns: 4, twoPane: false, rail: false, display: type.displayWide };
  if (width < 1280) return { breakpoint: 'wide', width, contentMaxWidth: 1020, pad: 30, columns: 4, twoPane: true, rail: false, display: type.displayWide };
  return { breakpoint: 'desktop', width, contentMaxWidth: 1160, pad: 36, columns: 4, twoPane: true, rail: false, display: type.displayWide };
}
