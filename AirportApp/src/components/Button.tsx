import type { LucideIcon } from 'lucide-react-native';
import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { colors, radii, spacing, touchTarget } from '../theme/tokens';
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
      {Icon && <Icon size={size === 'md' ? 20 : 17} color={fg} strokeWidth={2.2} />}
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
          <View pointerEvents="none" style={[styles.primarySheen, { borderTopLeftRadius: height / 2, borderTopRightRadius: height / 2 }]} />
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
  base: { justifyContent: 'center', paddingHorizontal: spacing.lg, paddingVertical: spacing.sm },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.sm },
  primary: {
    backgroundColor: colors.accent,
    overflow: 'hidden',
    shadowColor: colors.accent,
    shadowOpacity: 0.35,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 8 },
  },
  primarySheen: { position: 'absolute', left: 0, right: 0, top: 0, height: '50%', backgroundColor: colors.flash },
  dangerBorder: { borderColor: colors.danger, borderRadius: radii.pill },
  smallText: { fontSize: 14 },
});
