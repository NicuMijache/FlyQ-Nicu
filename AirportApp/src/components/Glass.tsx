import { useEffect, useState, type ReactNode } from 'react';
import { AccessibilityInfo, Platform, StyleSheet, View, type StyleProp, type ViewProps, type ViewStyle } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { useSettings } from '../store/settings';
import { colors, radii } from '../theme/tokens';

export type GlassLevel = 'glass' | 'strong' | 'opaque';

interface Props extends ViewProps {
  children?: ReactNode;
  /** „strong” pentru suprafețe cu mult text (boarding pass, sheet, bule de chat) */
  tone?: 'normal' | 'strong';
  radius?: number;
  style?: StyleProp<ViewStyle>;
  /** Umbră mai pronunțată, pentru elemente care plutesc (tab bar, sheet) */
  floating?: boolean;
}

/** Nivelul de sticlă: opac când utilizatorul cere transparență redusă (din aplicație sau din iOS). */
export function useGlassLevel(): GlassLevel {
  const reduce = useSettings(state => state.reduceTransparency);
  const [systemReduce, setSystemReduce] = useState(false);
  useEffect(() => {
    if (Platform.OS !== 'ios') return;
    AccessibilityInfo.isReduceTransparencyEnabled().then(setSystemReduce);
    const sub = AccessibilityInfo.addEventListener('reduceTransparencyChanged', setSystemReduce);
    return () => sub.remove();
  }, []);
  return reduce || systemReduce ? 'opaque' : 'glass';
}

// Sticlă „frosted”: alb translucid + contur luminos + reflex sus. Blur-ul real nu e folosit
// (biblioteca de blur nu e compatibilă cu RN 0.88), dar petele din fundal se văd prin suprafață.
export function Glass({ children, tone = 'normal', radius = radii.xl, style, floating, ...rest }: Props) {
  const level = useGlassLevel();
  const background =
    level === 'opaque' ? colors.surfaceOpaque : tone === 'strong' ? colors.glassStrong : colors.glassFrosted;
  return (
    <View
      style={[
        styles.base,
        { borderRadius: radius, backgroundColor: background },
        level === 'opaque' && styles.opaqueBorder,
        floating ? styles.floating : styles.resting,
        style,
      ]}
      {...rest}
    >
      {level !== 'opaque' && (
        // Reflexul de sus se estompează treptat, ca să nu apară o linie la jumătatea cardului
        <Svg pointerEvents="none" style={[styles.sheen, { borderTopLeftRadius: radius, borderTopRightRadius: radius }]} width="100%" height="100%">
          <Defs>
            <LinearGradient id="sheen" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor={colors.white} stopOpacity={0.45} />
              <Stop offset="1" stopColor={colors.white} stopOpacity={0} />
            </LinearGradient>
          </Defs>
          <Rect width="100%" height="100%" fill="url(#sheen)" />
        </Svg>
      )}
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    borderWidth: 1,
    borderColor: colors.glassBorder,
    overflow: Platform.OS === 'android' ? 'hidden' : 'visible',
  },
  opaqueBorder: { borderColor: colors.opaqueBorder },
  sheen: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    height: 56,
    overflow: 'hidden',
  },
  // Pe Android `elevation` pe o suprafață translucidă se vede prin ea ca un dreptunghi;
  // de aceea umbra e doar pe iOS, iar pe Android conturul alb face separarea.
  resting: Platform.select({
    ios: { shadowColor: colors.shadow, shadowOpacity: 0.1, shadowRadius: 18, shadowOffset: { width: 0, height: 8 } },
    default: {},
  }) as ViewStyle,
  floating: Platform.select({
    ios: { shadowColor: colors.shadow, shadowOpacity: 0.16, shadowRadius: 24, shadowOffset: { width: 0, height: 10 } },
    default: {},
  }) as ViewStyle,
});
