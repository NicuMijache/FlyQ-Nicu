import type { LucideIcon } from 'lucide-react-native';
import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { colors, ctaGradient, radii, spacing, touchTarget } from '../theme/tokens';
import { AppText } from './AppText';
import { Glass } from './Glass';

interface Props {
  label: string;
  onPress?: () => void;
  icon?: LucideIcon;
  variant?: 'primary' | 'glass' | 'danger';
  size?: 'md' | 'sm';
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  accessibilityHint?: string;
}

export function Button({ label, onPress, icon: Icon, variant = 'primary', size = 'md', disabled, style, accessibilityHint }: Props) {
  const height = size === 'md' ? 52 : touchTarget;
  const fg = variant === 'primary' ? colors.onAccent : variant === 'danger' ? colors.danger : colors.text;
  const content = (
    <View style={styles.row}>
      {Icon ? <Icon size={size === 'md' ? 20 : 17} color={fg} strokeWidth={2} /> : null}
      <AppText variant="headline" color={fg} weight="700" numberOfLines={2} align="center" style={size === 'sm' && styles.smallText}>
        {label}
      </AppText>
    </View>
  );

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: !!disabled }}
      style={({ pressed }) => [{ opacity: disabled ? 0.5 : pressed ? 0.85 : 1, transform: [{ scale: pressed ? 0.98 : 1 }] }, style]}
    >
      {variant === 'primary' ? (
        <View style={[styles.base, styles.primary, { minHeight: height, borderRadius: height / 2 }]}>
          {/* Gradientul „Arc” umple butonul; SVG-ul e decupat de colțurile rotunjite */}
          <Svg style={StyleSheet.absoluteFill} width="100%" height="100%" preserveAspectRatio="none">
            <Defs>
              <LinearGradient id="cta" x1="0" y1="0" x2="1" y2="1">
                {ctaGradient.map((c, i) => (
                  <Stop key={c} offset={i / (ctaGradient.length - 1)} stopColor={c} />
                ))}
              </LinearGradient>
            </Defs>
            <Rect width="100%" height="100%" fill="url(#cta)" />
          </Svg>
          {content}
        </View>
      ) : (
        <Glass radius={height / 2} style={[styles.base, { minHeight: height }, variant === 'danger' && styles.dangerBorder]}>
          {content}
        </Glass>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: { borderCurve: 'continuous', justifyContent: 'center', paddingHorizontal: spacing.lg, paddingVertical: spacing.sm },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.sm },
  // Butonul principal: gradient albastru → violet cu o strălucire indigo dedesubt
  primary: { backgroundColor: colors.accent, overflow: 'hidden', borderCurve: 'continuous', boxShadow: `0 6px 16px ${colors.shadowGlow}` },
  dangerBorder: { backgroundColor: colors.dangerSoft, borderColor: colors.dangerLine, borderRadius: radii.pill },
  smallText: { fontSize: 15 },
});
