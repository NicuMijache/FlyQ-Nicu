import type { LucideIcon } from 'lucide-react-native';
import { Check } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeIn, LinearTransition } from 'react-native-reanimated';
import { useT } from '../i18n';
import { colors, spacing } from '../theme/tokens';
import { AppText } from './AppText';

export type StepStatus = 'done' | 'current' | 'next' | 'skipped';

interface Props {
  icon: LucideIcon;
  title: string;
  meta: string;
  status: StepStatus;
  right?: ReactNode;
  last?: boolean;
  children?: ReactNode;
}

export function StepItem({ icon: Icon, title, meta, status, right, last, children }: Props) {
  const t = useT();
  const statusLabel = t(
    status === 'done' ? 'step.status.done' : status === 'current' ? 'step.status.current' : status === 'skipped' ? 'step.status.skipped' : 'step.status.next',
  );
  const DotIcon = status === 'done' ? Check : Icon;
  return (
    <Animated.View layout={LinearTransition.duration(250)} style={styles.step} accessible accessibilityLabel={`${title}, ${statusLabel}. ${meta}`}>
      <View style={styles.rail}>
        <View style={[styles.dot, dotStyles[status]]}>
          <DotIcon size={15} strokeWidth={2.5} color={status === 'done' || status === 'current' ? colors.white : colors.text3} />
        </View>
        {!last && <View style={[styles.line, status === 'done' && styles.lineDone]} />}
      </View>
      <View style={styles.body}>
        <View style={styles.titleRow}>
          <AppText variant="headline" color={status === 'skipped' ? colors.text2 : colors.text} style={styles.title}>
            {title}
          </AppText>
          {right}
        </View>
        <AppText variant="caption" weight="400" color={colors.text2}>
          {meta}
        </AppText>
        {children && <Animated.View entering={FadeIn.duration(250)}>{children}</Animated.View>}
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  step: { flexDirection: 'row', gap: spacing.md },
  rail: { alignItems: 'center', width: 32 },
  dot: { width: 30, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
  line: { flex: 1, width: 2, minHeight: 10, marginVertical: 3, borderRadius: 1, backgroundColor: colors.line },
  lineDone: { backgroundColor: colors.success },
  body: { flex: 1, paddingTop: 4, paddingBottom: spacing.md, gap: 1 },
  titleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm, flexWrap: 'wrap' },
  title: { flexShrink: 1 },
});

const dotStyles = StyleSheet.create({
  done: { backgroundColor: colors.success },
  current: { backgroundColor: colors.accent, borderWidth: 4, borderColor: colors.accentSoft },
  next: { backgroundColor: colors.white, borderWidth: 1.5, borderColor: colors.line },
  skipped: { borderWidth: 1.5, borderColor: colors.line, borderStyle: 'dashed' },
});
