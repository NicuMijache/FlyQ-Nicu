import { memo } from 'react';
import { StyleSheet } from 'react-native';
import Svg, { Defs, LinearGradient, RadialGradient, Rect, Stop } from 'react-native-svg';
import { colors } from '../theme/tokens';

interface Props {
  /** „sky” = fundalul din modul avion: aceleași roluri, pete mai saturate */
  variant?: 'default' | 'sky';
}

// Fundalul „Sky & Dawn”: un cer vertical (albastru → lavandă → piersică → alb, ca la geamul avionului
// în zori) și patru pete difuze peste care stă sticla. E desenat o singură dată per ecran.
export const GlassBackground = memo(function GlassBackground({ variant = 'default' }: Props) {
  const sky = variant === 'sky';
  const b1 = sky ? colors.skyBlob1 : colors.blob1;
  const b2 = sky ? colors.skyBlob2 : colors.blob2;
  const b3 = sky ? colors.skyBlob3 : colors.blob3;
  return (
    <Svg style={StyleSheet.absoluteFill} width="100%" height="100%" pointerEvents="none">
      <Defs>
        <LinearGradient id={`${variant}-canvas`} x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={sky ? colors.skyBg : colors.skyTop} />
          <Stop offset="0.25" stopColor={colors.skyMid} />
          <Stop offset="0.5" stopColor={colors.horizonLav} />
          <Stop offset="0.75" stopColor={colors.horizonPeach} />
          <Stop offset="1" stopColor={colors.cloudWhite} />
        </LinearGradient>
        <RadialGradient id={`${variant}-b1`} cx="100%" cy="0%" rx="80%" ry="36%">
          <Stop offset="0" stopColor={b1} stopOpacity={sky ? 0.8 : 0.55} />
          <Stop offset="1" stopColor={b1} stopOpacity={0} />
        </RadialGradient>
        <RadialGradient id={`${variant}-b2`} cx="0%" cy="72%" rx="78%" ry="34%">
          <Stop offset="0" stopColor={b2} stopOpacity={sky ? 0.75 : 0.5} />
          <Stop offset="1" stopColor={b2} stopOpacity={0} />
        </RadialGradient>
        <RadialGradient id={`${variant}-b3`} cx="85%" cy="100%" rx="62%" ry="28%">
          <Stop offset="0" stopColor={b3} stopOpacity={sky ? 0.7 : 0.45} />
          <Stop offset="1" stopColor={b3} stopOpacity={0} />
        </RadialGradient>
        <RadialGradient id={`${variant}-b4`} cx="10%" cy="22%" rx="55%" ry="22%">
          <Stop offset="0" stopColor={colors.blob4} stopOpacity={0.35} />
          <Stop offset="1" stopColor={colors.blob4} stopOpacity={0} />
        </RadialGradient>
      </Defs>
      <Rect width="100%" height="100%" fill={`url(#${variant}-canvas)`} />
      <Rect width="100%" height="100%" fill={`url(#${variant}-b1)`} />
      <Rect width="100%" height="100%" fill={`url(#${variant}-b2)`} />
      <Rect width="100%" height="100%" fill={`url(#${variant}-b3)`} />
      <Rect width="100%" height="100%" fill={`url(#${variant}-b4)`} />
    </Svg>
  );
});
