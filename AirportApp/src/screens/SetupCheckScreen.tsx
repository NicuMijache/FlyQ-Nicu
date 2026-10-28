import { Plane } from 'lucide-react-native';
import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Circle, Defs, RadialGradient, Rect, Stop } from 'react-native-svg';
import { useT } from '../i18n';
import { useLayout } from '../theme/responsive';
import { colors, radii, spacing } from '../theme/tokens';

// Ecran de verificare pentru Etapa 2: confirmă că bibliotecile native sunt legate
// (SVG, Reanimated, iconițe, safe area) și arată clasa de ecran curentă.
export function SetupCheckScreen() {
  const t = useT();
  const layout = useLayout();
  const pulse = useSharedValue(1);

  useEffect(() => {
    pulse.value = withRepeat(withTiming(1.25, { duration: 1100 }), -1, true);
  }, [pulse]);

  const pulseStyle = useAnimatedStyle(() => ({ transform: [{ scale: pulse.value }] }));

  return (
    <View style={styles.fill}>
      <Svg style={StyleSheet.absoluteFill} width="100%" height="100%">
        <Defs>
          <RadialGradient id="b1" cx="0%" cy="0%" r="70%">
            <Stop offset="0" stopColor={colors.blob1} />
            <Stop offset="1" stopColor={colors.blob1} stopOpacity={0} />
          </RadialGradient>
          <RadialGradient id="b2" cx="100%" cy="40%" r="60%">
            <Stop offset="0" stopColor={colors.blob2} />
            <Stop offset="1" stopColor={colors.blob2} stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Rect width="100%" height="100%" fill={colors.bg} />
        <Rect width="100%" height="100%" fill="url(#b1)" />
        <Rect width="100%" height="100%" fill="url(#b2)" />
      </Svg>
      <SafeAreaView style={styles.content}>
        <View style={styles.card}>
          <View style={styles.iconRow}>
            <Animated.View style={[styles.halo, pulseStyle]}>
              <Svg width={64} height={64}>
                <Circle cx={32} cy={32} r={30} fill={colors.accentSoft} />
              </Svg>
            </Animated.View>
            <View style={styles.planeTile} accessibilityLabel={t('app.name')}>
              <Plane color={colors.onAccent} size={26} />
            </View>
          </View>
          <Text style={[styles.title, layout.type.title]}>{t('setup.title')}</Text>
          <Text style={styles.subtitle}>{t('setup.subtitle')}</Text>
          <View style={styles.rows}>
            <Row label={t('setup.sizeClass')} value={layout.sizeClass} />
            <Row label={t('setup.window')} value={`${Math.round(layout.width)} × ${Math.round(layout.height)}`} />
            <Row label={t('setup.fontScale')} value={`${layout.fontScale.toFixed(2)}×`} />
          </View>
        </View>
      </SafeAreaView>
    </View>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={styles.rowValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  content: { flex: 1, justifyContent: 'center', padding: spacing.lg },
  card: {
    alignSelf: 'center',
    width: '100%',
    maxWidth: 480,
    padding: spacing.xl,
    borderRadius: radii.xl,
    backgroundColor: colors.glassFrosted,
    borderWidth: 1,
    borderColor: colors.glassBorder,
    shadowColor: colors.shadow,
    shadowOpacity: 0.12,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 10 },
    elevation: 6,
  },
  iconRow: { width: 64, height: 64, alignItems: 'center', justifyContent: 'center', marginBottom: spacing.lg },
  halo: { position: 'absolute' },
  planeTile: {
    width: 48,
    height: 48,
    borderRadius: radii.md,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { color: colors.text },
  subtitle: { color: colors.text2, fontSize: 15, marginTop: spacing.sm },
  rows: { marginTop: spacing.lg },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.line,
    gap: spacing.md,
  },
  rowLabel: { color: colors.text2, fontSize: 14, fontWeight: '600' },
  rowValue: { color: colors.text, fontSize: 14, fontWeight: '700' },
});
