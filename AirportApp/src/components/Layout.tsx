import type { LucideIcon } from 'lucide-react-native';
import { ChevronLeft } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTabBarInset } from '../app/tabBarInset';
import { useT } from '../i18n';
import { useLayout } from '../theme/responsive';
import { colors, spacing } from '../theme/tokens';
import { AppText } from './AppText';
import { Button } from './Button';
import { IconTile } from './Controls';
import { Glass } from './Glass';
import { GlassBackground } from './GlassBackground';

// ───────── Screen: fundal + safe area + padding responsive ─────────

interface ScreenProps {
  children: ReactNode;
  scroll?: boolean;
  background?: 'default' | 'sky';
  /** Ecranele din stack-ul de onboarding nu au tab bar */
  withTabBar?: boolean;
  contentStyle?: StyleProp<ViewStyle>;
  /** Lățime maximă a conținutului pe tablete, ca rândurile de text să rămână lizibile */
  maxWidth?: number;
  /** Element fixat sus, care nu se derulează odată cu conținutul (de exemplu banda cu biletul) */
  top?: ReactNode;
}

export function Screen({ children, scroll, background = 'default', withTabBar = true, contentStyle, maxWidth, top }: ScreenProps) {
  const insets = useSafeAreaInsets();
  const tabInset = useTabBarInset();
  const { sizeClass } = useLayout();
  const padH = sizeClass === 'compact' ? spacing.md : sizeClass === 'regular' ? spacing.lg : spacing.xl;
  const bottom = (withTabBar ? tabInset : insets.bottom) + spacing.lg;
  const width = maxWidth ? { maxWidth, width: '100%' as const, alignSelf: 'center' as const } : null;
  const inner = [
    styles.content,
    { paddingTop: top ? spacing.md : insets.top + spacing.xs, paddingHorizontal: padH, paddingBottom: bottom },
    width,
    contentStyle,
  ];
  return (
    <View style={styles.fill}>
      <GlassBackground variant={background} />
      {top ? <View style={[{ paddingTop: insets.top + spacing.xs, paddingHorizontal: padH }, width]}>{top}</View> : null}
      {scroll ? (
        <ScrollView contentContainerStyle={inner} showsVerticalScrollIndicator={false}>
          {children}
        </ScrollView>
      ) : (
        <View style={[styles.fill, inner]}>{children}</View>
      )}
    </View>
  );
}

// ───────── Header ─────────

export function ScreenHeader({
  title,
  subtitle,
  right,
  onBack,
  titleSize = 'title',
  onTitleLongPress,
}: {
  title: string;
  subtitle?: string;
  right?: ReactNode;
  onBack?: () => void;
  titleSize?: 'title' | 'headline';
  onTitleLongPress?: () => void;
}) {
  const t = useT();
  return (
    <View style={styles.header}>
      {onBack && <RoundButton icon={ChevronLeft} label={t('common.back')} onPress={onBack} />}
      <Pressable style={styles.headerText} onLongPress={onTitleLongPress} delayLongPress={600} disabled={!onTitleLongPress} accessibilityRole="header">
        <AppText variant={titleSize} weight={titleSize === 'headline' ? '700' : undefined} numberOfLines={2}>
          {title}
        </AppText>
        {subtitle ? (
          <AppText variant="caption" color={colors.text2} numberOfLines={2} style={styles.subtitle}>
            {subtitle}
          </AppText>
        ) : null}
      </Pressable>
      {right}
    </View>
  );
}

export function RoundButton({ icon: Icon, label, onPress, active }: { icon: LucideIcon; label: string; onPress?: () => void; active?: boolean }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={label} hitSlop={4}>
      {active ? (
        <View style={[styles.round, styles.roundActive]}>
          <Icon size={20} color={colors.onAccent} />
        </View>
      ) : (
        <Glass radius={24} style={styles.round}>
          <Icon size={20} color={colors.text} />
        </Glass>
      )}
    </Pressable>
  );
}

// ───────── List row ─────────

export function ListRow({
  icon,
  iconTone = 'soft',
  title,
  subtitle,
  right,
  onPress,
  last,
}: {
  icon?: LucideIcon;
  iconTone?: 'soft' | 'accent' | 'plain' | 'warning' | 'success';
  title: string;
  subtitle?: string;
  right?: ReactNode;
  onPress?: () => void;
  last?: boolean;
}) {
  const body = (
    <View style={[styles.row, !last && styles.rowBorder]}>
      {icon && <IconTile icon={icon} tone={iconTone} />}
      <View style={styles.rowText}>
        <AppText variant="headline" weight="600">
          {title}
        </AppText>
        {subtitle ? (
          <AppText variant="caption" color={colors.text2} weight="400">
            {subtitle}
          </AppText>
        ) : null}
      </View>
      {right}
    </View>
  );
  return onPress ? (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={title}>
      {body}
    </Pressable>
  ) : (
    body
  );
}

// ───────── Empty / error state ─────────

export function EmptyState({
  icon,
  title,
  body,
  actionLabel,
  onAction,
  tone = 'soft',
}: {
  icon: LucideIcon;
  title: string;
  body: string;
  actionLabel?: string;
  onAction?: () => void;
  tone?: 'soft' | 'warning';
}) {
  return (
    <Glass style={styles.empty}>
      <IconTile icon={icon} size={60} tone={tone} />
      <AppText variant="headline" align="center">
        {title}
      </AppText>
      <AppText variant="body" color={colors.text2} align="center">
        {body}
      </AppText>
      {actionLabel && <Button label={actionLabel} onPress={onAction} size="sm" />}
    </Glass>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  content: { gap: spacing.md, flexGrow: 1 },
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, minHeight: 52 },
  headerText: { flex: 1 },
  subtitle: { marginTop: 2 },
  round: { width: 46, height: 46, alignItems: 'center', justifyContent: 'center' },
  roundActive: { borderRadius: 23, backgroundColor: colors.accent },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, minHeight: 56, paddingVertical: spacing.sm },
  rowBorder: { borderBottomWidth: 1, borderBottomColor: colors.line },
  rowText: { flex: 1, gap: 1 },
  empty: { alignItems: 'center', gap: spacing.md, padding: spacing.xl },
});
