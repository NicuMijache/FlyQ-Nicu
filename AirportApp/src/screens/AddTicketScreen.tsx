import { useNavigation } from '@react-navigation/native';
import { ChevronRight, ClipboardPaste, Globe, Lock, Plane, ScanLine, Ticket, type LucideIcon } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { AppText } from '../components/AppText';
import { Badge } from '../components/Badge';
import { IconTile } from '../components/Controls';
import { ErrorBanner } from '../components/ErrorBanner';
import { FlyQLoader } from '../components/brand/FlyQLoader';
import { useBriefLoading } from '../components/brand/useBriefLoading';
import { Glass } from '../components/Glass';
import { RoundButton, ScrollScreen } from '../components/Layout';
import { useT } from '../i18n';
import { DEMO_BCBP } from '../lib/bcbp';
import { useAddTicket } from '../store/addTicket';
import { useSettings } from '../store/settings';
import { useLayout } from '../theme/responsive';
import { colors, spacing } from '../theme/tokens';
import { BrandLogo } from '../components/BrandLogo';

export function AddTicketScreen() {
  const t = useT();
  const navigation = useNavigation();
  const addTicket = useAddTicket();
  const { language, setLanguage } = useSettings();
  const { sizeClass } = useLayout();
  const [error, setError] = useState<string | null>(null);

  const [verifying, runAfterLoader] = useBriefLoading();
  const addDemo = () =>
    runAfterLoader(() => {
      const result = addTicket(DEMO_BCBP, true);
      if (!result.ok) setError(t('add.notFound', { flight: result.flight ?? '' }));
    });

  return (
    <>
      <ScrollScreen bottomInset="safeArea" column="columnNarrow">
      <View style={styles.top}>
        <View style={styles.brand}>
          <BrandLogo size={36} />
          <AppText variant="headline">{t('app.name')}</AppText>
        </View>
        <RoundButton icon={Globe} label={t('add.language')} onPress={() => setLanguage(language === 'ro' ? 'en' : 'ro')} />
      </View>

      {sizeClass !== 'compact' && <Hero />}

      <View style={styles.intro}>
        <AppText variant="title">{t('add.title')}</AppText>
        <AppText variant="body" color={colors.text2}>
          {t('add.subtitle')}
        </AppText>
      </View>

      <Option index={0} icon={ScanLine} title={t('add.scan')} hint={t('add.scanHint')} highlighted onPress={() => navigation.navigate('Scan')} />
      <Option index={1} icon={ClipboardPaste} title={t('add.paste')} hint={t('add.pasteHint')} onPress={() => navigation.navigate('Paste')} />
      <Option index={2} icon={Ticket} title={t('add.demo')} hint={t('add.demoHint')} badge={t('add.demoBadge')} onPress={addDemo} />

      {error ? <ErrorBanner message={error} /> : null}

      <View style={styles.privacy}>
        <Lock size={14} color={colors.text2} />
        <AppText variant="caption" weight="400" color={colors.text2}>
          {t('add.privacy')}
        </AppText>
      </View>
      </ScrollScreen>
      {verifying ? <FlyQLoader variant="overlay" message={t('loader.ticket')} /> : null}
    </>
  );
}

function Option({
  icon,
  title,
  hint,
  badge,
  highlighted,
  onPress,
  index,
}: {
  icon: LucideIcon;
  title: string;
  hint: string;
  badge?: string;
  highlighted?: boolean;
  onPress: () => void;
  index: number;
}) {
  return (
    <Animated.View entering={FadeInDown.delay(80 * index).duration(300)}>
      <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={`${title}. ${hint}`} style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1 })}>
        <Glass radius={22} style={[styles.option, highlighted && styles.optionHl]}>
          <IconTile icon={icon} tone={highlighted ? 'accent' : 'soft'} size={48} />
          <View style={styles.optionText}>
            <View style={styles.optionTitle}>
              <AppText variant="headline">{title}</AppText>
              {badge ? <Badge label={badge} /> : null}
            </View>
            <AppText variant="caption" weight="400" color={colors.text2}>
              {hint}
            </AppText>
          </View>
          <ChevronRight size={20} color={colors.text3} />
        </Glass>
      </Pressable>
    </Animated.View>
  );
}

function Hero() {
  return (
    <View style={styles.hero} accessible={false} importantForAccessibility="no-hide-descendants">
      <Glass radius={22} style={[styles.miniPass, styles.miniBack]}>
        <AppText variant="title" align="right">
          CRA
        </AppText>
        <AppText variant="caption" color={colors.text2} align="right">
          W6 3542
        </AppText>
      </Glass>
      <Glass tone="strong" radius={22} style={[styles.miniPass, styles.miniFront]}>
        <View style={styles.miniRoute}>
          <AppText variant="title">CRA</AppText>
          <Plane size={22} color={colors.accent} />
          <AppText variant="title">LTN</AppText>
        </View>
        <View style={styles.miniLine}>
          <AppText variant="caption" color={colors.text2}>
            31 OCT · 10:40
          </AppText>
          <AppText variant="caption" color={colors.text2}>
            Poarta 3
          </AppText>
        </View>
      </Glass>
      <View style={styles.spark}>
        <BrandLogo size={52} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  brand: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  hero: { height: 170, marginTop: spacing.xs },
  miniPass: { position: 'absolute', width: 228, height: 116, padding: spacing.lg, justifyContent: 'space-between' },
  miniBack: { left: 110, top: 12, transform: [{ rotate: '7deg' }] },
  // Biletul din față e opac, ca să nu se vadă prin el cel din spate
  miniFront: { left: 14, top: 40, transform: [{ rotate: '-5deg' }], backgroundColor: colors.surfaceOpaque },
  miniRoute: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  miniLine: { flexDirection: 'row', justifyContent: 'space-between' },
  // Logo-ul FlyQ ca accent pe ilustrația cu bilete
  spark: { position: 'absolute', left: 244, top: 0, boxShadow: `0 8px 24px ${colors.shadowFloat}`, borderRadius: 12 },
  intro: { gap: spacing.sm },
  option: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg, padding: spacing.lg },
  optionHl: { borderColor: colors.accent, borderWidth: 2 },
  optionText: { flex: 1, gap: 2 },
  optionTitle: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, flexWrap: 'wrap' },
  privacy: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.sm, marginTop: 'auto', paddingTop: spacing.md },
});
