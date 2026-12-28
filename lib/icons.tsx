import React from 'react';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { palette } from './theme';
/**
 * ReturnReady mark: a coral ticket stub with a perforated tear line
 * and a return arrow. The tear line doubles as the pull to refresh
 * motif (the stub tears and re-forms).
 */
export function TicketMark({ size = 56, fill = 0.6 }: { size?: number; fill?: number }) {
  const clamped = Math.max(0, Math.min(1, fill));
  return (
    <Svg width={size} height={size} viewBox="0 0 64 64">
      <Rect x={2} y={2} width={60} height={60} rx={16} fill={palette.coral} />
      <Rect x={10} y={18} width={44} height={28} rx={6} fill={palette.cream} />
      <Circle cx={10} cy={32} r={4} fill={palette.coral} />
      <Circle cx={54} cy={32} r={4} fill={palette.coral} />
      <Path d="M42 24v16" stroke={palette.coral} strokeWidth={2} strokeDasharray="3 3" opacity={0.35 + clamped * 0.65} />
      <Path d="M34 27l-7 5 7 5" fill="none" stroke={palette.ink} strokeWidth={3.4} strokeLinecap="round" strokeLinejoin="round" />
      <Path d="M27 32h9" stroke={palette.ink} strokeWidth={3.4} strokeLinecap="round" />
    </Svg>
  );
}
