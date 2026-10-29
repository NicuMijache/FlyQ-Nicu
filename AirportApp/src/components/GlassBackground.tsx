import { memo } from 'react';
import { StyleSheet } from 'react-native';
import Svg, { Defs, RadialGradient, Rect, Stop } from 'react-native-svg';
import { colors } from '../theme/tokens';

interface Props {
  /** „sky” = fundalul din modul avion: aceleași roluri, pete mai saturate */
  variant?: 'default' | 'sky';
}

// Fundalul cu trei pete difuze peste care stă sticla. E desenat o singură dată per ecran.
export const GlassBackground = memo(function GlassBackground({ variant = 'default' }: Props) {
  const sky = variant === 'sky';
  const bg = sky ? colors.skyBg : colors.bg;
  const b1 = sky ? colors.skyBlob1 : colors.blob1;
  const b2 = sky ? colors.skyBlob2 : colors.blob2;
  const b3 = sky ? colors.skyBlob3 : colors.blob3;
  return (
    <Svg style={StyleSheet.absoluteFill} width="100%" height="100%" pointerEvents="none">
      <Defs>
        <RadialGradient id={`${variant}-b1`} cx="0%" cy="2%" rx="75%" ry="40%">
          <Stop offset="0" stopColor={b1} stopOpacity={0.95} />
          <Stop offset="1" stopColor={b1} stopOpacity={0} />
        </RadialGradient>
        <RadialGradient id={`${variant}-b2`} cx="100%" cy="34%" rx="70%" ry="38%">
          <Stop offset="0" stopColor={b2} stopOpacity={0.85} />
          <Stop offset="1" stopColor={b2} stopOpacity={0} />
        </RadialGradient>
        <RadialGradient id={`${variant}-b3`} cx="20%" cy="100%" rx="85%" ry="38%">
          <Stop offset="0" stopColor={b3} stopOpacity={0.9} />
          <Stop offset="1" stopColor={b3} stopOpacity={0} />
        </RadialGradient>
      </Defs>
      <Rect width="100%" height="100%" fill={bg} />
      <Rect width="100%" height="100%" fill={`url(#${variant}-b1)`} />
      <Rect width="100%" height="100%" fill={`url(#${variant}-b2)`} />
      <Rect width="100%" height="100%" fill={`url(#${variant}-b3)`} />
    </Svg>
  );
});
