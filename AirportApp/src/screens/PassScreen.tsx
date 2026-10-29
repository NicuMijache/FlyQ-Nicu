import { CommonActions, useNavigation, useRoute, type RouteProp } from '@react-navigation/native';
import { ChevronLeft, CircleCheck, Plane, Route as RouteIcon } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeInDown, ZoomIn } from 'react-native-reanimated';
import Svg, { Rect } from 'react-native-svg';
import type { RootStackParamList } from '../app/navigation';
import { AppText } from '../components/AppText';
import { Button } from '../components/Button';
import { Glass } from '../components/Glass';
import { EmptyState, RoundButton, Screen, ScrollScreen, ScreenHeader } from '../components/Layout';
import { useLanguage, useT } from '../i18n';
import { maskPnr } from '../lib/bcbp';
import { formatDuration, formatLocalTime, formatLongDate, minutesBetween } from '../lib/time';
import { flightData } from '../services';
import { useTickets } from '../store/tickets';
import { useLayout } from '../theme/responsive';
import { colors, spacing } from '../theme/tokens';

export function PassScreen() {
  const t = useT();
  const language = useLanguage();
  const navigation = useNavigation();
  const { params } = useRoute<RouteProp<RootStackParamList, 'Pass'>>();
  const ticket = useTickets(s => s.tickets.find(x => x.id === params.ticketId));
  const { type, sizeClass } = useLayout();

  const flight = ticket ? flightData.getFlight(ticket.flightId) : null;
  const from = flight ? flightData.getAirport(flight.from) : null;
  const to = flight ? flightData.getAirport(flight.to) : null;

  if (!ticket || !flight || !from || !to) {
    return (
      <Screen bottomInset="safeArea">
        <EmptyState icon={Plane} title={t('journey.empty.title')} body={t('journey.empty.body')} actionLabel={t('common.back')} onAction={() => navigation.goBack()} />
      </Screen>
    );
  }

  const start = () =>
    navigation.dispatch(CommonActions.reset({ index: 0, routes: [{ name: 'Main', params: { screen: 'Journey' } }] }));
  const codeSize = sizeClass === 'compact' ? 40 : type.display.fontSize;

  return (
    <ScrollScreen bottomInset="safeArea" column="columnNarrow">
      <ScreenHeader
        title={t('pass.title')}
        subtitle={formatLongDate(flight.departureUtc, from.utcOffsetMin, language)}
        right={params.justAdded ? undefined : <RoundButton icon={ChevronLeft} label={t('common.back')} onPress={() => navigation.goBack()} />}
      />
      {params.justAdded && (
        <Animated.View entering={ZoomIn.duration(300)}>
          <Glass radius={18} style={styles.toast}>
            <CircleCheck size={20} color={colors.success} />
            <AppText variant="headline" color={colors.successText} style={styles.flex}>
              {t('pass.added')}
            </AppText>
          </Glass>
        </Animated.View>
      )}

      <Animated.View entering={FadeInDown.duration(350)}>
        <Glass tone="strong" radius={28} style={styles.pass}>
          <View style={styles.top}>
            <View style={styles.airline}>
              <AppText variant="caption" color={colors.text2}>
                <AppText variant="caption" weight="700">{flight.carrierName}</AppText> · {flight.carrier} {flight.flightNumber}
              </AppText>
              <AppText variant="caption" color={colors.text2}>
                {flight.aircraft.replace('Airbus ', '')}
              </AppText>
            </View>
            <View style={styles.route}>
              <View style={styles.end}>
                <AppText variant="display" style={{ fontSize: codeSize }}>{from.code}</AppText>
                <AppText variant="caption" color={colors.text2}>{from.city}</AppText>
                <AppText variant="title" tabular style={styles.time}>{formatLocalTime(flight.departureUtc, from.utcOffsetMin)}</AppText>
              </View>
              <View style={styles.mid}>
                <Plane size={24} color={colors.accent} />
                <View style={styles.dash} />
                <AppText variant="caption" color={colors.text2}>
                  {formatDuration(minutesBetween(flight.departureUtc, flight.arrivalUtc), language)}
                </AppText>
              </View>
              <View style={[styles.end, styles.endRight]}>
                <AppText variant="display" style={{ fontSize: codeSize }}>{to.code}</AppText>
                <AppText variant="caption" color={colors.text2} align="right">{to.city}</AppText>
                <AppText variant="title" tabular style={styles.time}>{formatLocalTime(flight.arrivalUtc, to.utcOffsetMin)}</AppText>
              </View>
            </View>
          </View>
          <View style={styles.perf} />
          <View style={styles.grid}>
            <Cell label={t('pass.gate')} value={flight.gate} size="big" />
            <Cell label={t('pass.boarding')} value={formatLocalTime(flight.boardingUtc, from.utcOffsetMin)} />
            <Cell label={t('pass.seat')} value={ticket.pass.seat} />
            <Cell label={t('pass.passenger')} value={ticket.pass.passengerName} size="small" />
            <Cell label={t('pass.group')} value={String(ticket.boardingGroup)} size="small" />
            <Cell label={t('pass.pnr')} value={maskPnr(ticket.pass.pnr)} size="small" />
          </View>
          <View style={styles.barcode} accessible accessibilityLabel={t('pass.barcode')}>
            <Barcode seed={ticket.pass.raw} />
          </View>
        </Glass>
      </Animated.View>

      {params.justAdded && <Button label={t('pass.start')} icon={RouteIcon} onPress={start} style={styles.cta} />}
    </ScrollScreen>
  );
}

// Mărimea valorii e o variantă explicită: poarta mare, rândul 1 ca titlu, rândul 2 (pasager, grupă, PNR) uniform
function Cell({ label, value, size = 'normal' }: { label: string; value: string; size?: 'big' | 'normal' | 'small' }) {
  return (
    <View style={styles.cell}>
      <AppText variant="label">{label}</AppText>
      <AppText
        variant={size === 'big' ? 'countdown' : size === 'small' ? 'headline' : 'title'}
        color={size === 'big' ? colors.accentText : colors.text}
        weight="700"
        numberOfLines={1}
        adjustsFontSizeToFit
      >
        {value}
      </AppText>
    </View>
  );
}

// Cod de bare decorativ, derivat determinist din codul BCBP
function Barcode({ seed }: { seed: string }) {
  const bars: { x: number; w: number }[] = [];
  let x = 0;
  for (let i = 0; x < 300; i++) {
    const c = seed.charCodeAt(i % seed.length);
    const w = (c % 3) + 1;
    bars.push({ x, w });
    x += w + ((c >> 2) % 3) + 1;
  }
  return (
    <Svg width="100%" height="100%" viewBox="0 0 300 40" preserveAspectRatio="none">
      {bars.map((b, i) => (
        <Rect key={i} x={b.x} y={0} width={b.w} height={40} fill={colors.text} />
      ))}
    </Svg>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  toast: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingHorizontal: spacing.lg, paddingVertical: spacing.md },
  pass: { overflow: 'hidden' },
  top: { padding: spacing.lg, paddingBottom: spacing.md },
  airline: { flexDirection: 'row', justifyContent: 'space-between', gap: spacing.sm },
  route: { flexDirection: 'row', alignItems: 'flex-end', marginTop: spacing.md },
  end: { gap: 2 },
  endRight: { alignItems: 'flex-end' },
  time: { marginTop: 2 },
  mid: { flex: 1, alignItems: 'center', gap: 6, paddingHorizontal: spacing.sm, paddingBottom: 30 },
  dash: { alignSelf: 'stretch', borderTopWidth: 2, borderStyle: 'dashed', borderColor: colors.accentSoft },
  perf: { marginHorizontal: spacing.lg, borderTopWidth: 2, borderStyle: 'dashed', borderColor: colors.line },
  grid: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: spacing.lg, paddingVertical: spacing.md, rowGap: spacing.md },
  cell: { width: '33.33%', paddingRight: spacing.sm, gap: 3 },
  barcode: { height: 56, marginHorizontal: spacing.lg, marginBottom: spacing.lg, padding: spacing.sm, borderRadius: 12, backgroundColor: colors.white },
  cta: { marginTop: 'auto' },
});
