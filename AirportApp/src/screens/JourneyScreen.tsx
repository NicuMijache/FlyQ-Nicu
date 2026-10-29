import { useNavigation } from '@react-navigation/native';
import {
  Check,
  DoorOpen,
  Droplet,
  IdCard,
  Laptop,
  Luggage,
  Map as MapIcon,
  Plane,
  RotateCcw,
  ShieldCheck,
  Ticket,
  Toilet,
  Building2,
  type LucideIcon,
} from 'lucide-react-native';
import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { AppText } from '../components/AppText';
import { Badge } from '../components/Badge';
import { Button } from '../components/Button';
import { Glass } from '../components/Glass';
import { EmptyState, Screen, ScrollScreen, ScreenHeader } from '../components/Layout';
import { TicketStrip } from '../components/TicketStrip';
import { MapPanel } from '../components/map/MapPanel';
import { StepItem } from '../components/StepItem';
import { useLanguage, useT, type TranslationKey } from '../i18n';
import { buildSteps, remainingWalkMin, stepStates, URGENT_GATE_MIN, type JourneyStep, type PrepKey, type StepState } from '../lib/journey';
import { formatDuration, formatLocalTime, formatLongDate, minutesBetween } from '../lib/time';
import { useNow } from '../lib/useNow';
import { flightData } from '../services';
import { useActiveTicket, useTickets } from '../store/tickets';
import { useLayout } from '../theme/responsive';
import { colors, spacing } from '../theme/tokens';
import type { Airport, Flight } from '../types';

const STEP_ICONS: Record<JourneyStep['id'], LucideIcon> = {
  arrive: Building2,
  checkin: Luggage,
  security: ShieldCheck,
  passport: IdCard,
  gate: DoorOpen,
  boarding: Plane,
};

const PREP_ICONS: Record<PrepKey, LucideIcon> = {
  liquids: Droplet,
  laptop: Laptop,
  document: IdCard,
  pass: Ticket,
  bag: Luggage,
  toilet: Toilet,
};

export function JourneyScreen() {
  const t = useT();
  const language = useLanguage();
  const navigation = useNavigation();
  const ticket = useActiveTicket();
  const completed = useTickets(s => (ticket ? s.completedSteps[ticket.id] ?? [] : []));
  const completeStep = useTickets(s => s.completeStep);
  const resetSteps = useTickets(s => s.resetSteps);
  const now = useNow();
  const { columns, sideNav } = useLayout();

  const flight = ticket ? flightData.getFlight(ticket.flightId) : null;
  const from = flight ? flightData.getAirport(flight.from) : null;
  const to = flight ? flightData.getAirport(flight.to) : null;

  if (!ticket || !flight || !from || !to) {
    return (
      <Screen>
        <ScreenHeader title={t('journey.title')} />
        <EmptyState icon={Ticket} title={t('journey.empty.title')} body={t('journey.empty.body')} actionLabel={t('journey.empty.cta')} onAction={() => navigation.navigate('AddTicket')} />
      </Screen>
    );
  }

  const steps = buildSteps(ticket, flight, from, to);
  const states = stepStates(steps, completed);
  const current = steps.find((_, i) => states[i] === 'current');
  // Biletul stă fixat sus în locul titlului; pe tableta landscape e în meniul lateral, deci păstrăm doar titlul
  const header = sideNav ? (
    <ScreenHeader title={t('journey.title')} subtitle={formatLongDate(flight.departureUtc, from.utcOffsetMin, language)} />
  ) : null;
  const showOnMap = (nodeId: string) => navigation.navigate('Main', { screen: 'Map', params: { targetNodeId: nodeId } });

  const timeline = (
    <>
      <GateBanner flight={flight} from={from} now={now} walkMin={remainingWalkMin(steps, states)}>
        {sideNav ? <GateNumber gate={flight.gate} /> : null}
      </GateBanner>
      <Glass style={styles.timeline}>
        {steps.map((step, i) => (
          <StepItem
            key={step.id}
            icon={STEP_ICONS[step.id]}
            title={t(`journey.step.${step.id}` as TranslationKey, { gate: flight.gate })}
            meta={stepMeta(step, t, flight, ticket.boardingGroup, ticket.pass.seat, from)}
            status={states[i]!}
            right={<StepRight state={states[i]!} step={step} flight={flight} from={from} />}
            last={i === steps.length - 1}
          >
            {states[i] === 'current' && (
              <View style={styles.prep}>
                <AppText variant="label">{t('journey.prepare')}</AppText>
                {step.prep.map(key => {
                  const Icon = PREP_ICONS[key];
                  return (
                    <View key={key} style={styles.prepRow}>
                      <Icon size={17} color={colors.accent} />
                      <AppText variant="body" style={styles.flex}>
                        {t(`journey.prep.${key}` as TranslationKey)}
                      </AppText>
                    </View>
                  );
                })}
                <View style={styles.prepActions}>
                  {/* Acțiunea principală a pasului e să-l bifezi; harta e un ajutor, deci rămâne secundară */}
                  <Button label={t('journey.done')} icon={Check} size="sm" onPress={() => completeStep(ticket.id, step.id)} />
                  {columns === 1 ? <Button label={t('journey.showOnMap')} icon={MapIcon} size="sm" variant="glass" onPress={() => showOnMap(step.targetNodeId)} /> : null}
                </View>
              </View>
            )}
          </StepItem>
        ))}
      </Glass>
      {!current && (
        <Animated.View entering={FadeIn}>
          <Glass style={styles.allDone}>
            <AppText variant="headline" align="center">{t('journey.allDone')}</AppText>
            <Button label={t('journey.restart')} icon={RotateCcw} variant="glass" size="sm" onPress={() => resetSteps(ticket.id)} />
          </Glass>
        </Animated.View>
      )}
    </>
  );

  // Tabletă: pașii în stânga, harta (spre pasul curent) în dreapta
  if (columns === 2) {
    return (
      <Screen contentStyle={styles.tabletContent} top={<TicketStrip />}>
        {header}
        <View style={styles.columns}>
          <ScrollView style={styles.leftColumn} contentContainerStyle={styles.leftContent} showsVerticalScrollIndicator={false}>
            {timeline}
          </ScrollView>
          <View style={styles.mapColumn}>
            <MapPanel targetNodeId={current?.targetNodeId ?? `f1_gate${flight.gate}`} showDebug={false} />
          </View>
        </View>
      </Screen>
    );
  }

  return (
    <ScrollScreen top={<TicketStrip />}>
      {header}
      {timeline}
    </ScrollScreen>
  );
}

function stepMeta(step: JourneyStep, t: ReturnType<typeof useT>, flight: Flight, group: number, seat: string, from: Airport): string {
  switch (step.id) {
    case 'checkin':
      return t(step.skipped ? 'journey.step.checkin.metaSkip' : 'journey.step.checkin.meta');
    case 'gate':
      return t('journey.step.gate.meta', { floor: flight.gateFloor });
    case 'boarding':
      return `${formatLocalTime(flight.boardingUtc, from.utcOffsetMin)} · ${t('journey.step.boarding.meta', { group, seat })}`;
    default:
      return t(`journey.step.${step.id}.meta` as TranslationKey);
  }
}

function StepRight({ state, step, flight, from }: { state: StepState; step: JourneyStep; flight: Flight; from: Airport }) {
  const t = useT();
  if (state === 'skipped') return <Badge label={t('journey.skipped')} />;
  if (state === 'current') return <Badge label={t('journey.now', { min: step.etaMin })} tone="accent" />;
  if (step.id === 'boarding') {
    return (
      <AppText variant="caption" color={colors.text2} tabular>
        {formatLocalTime(flight.boardingUtc, from.utcOffsetMin)}
      </AppText>
    );
  }
  if (state === 'next') {
    return (
      <AppText variant="caption" color={colors.text2}>
        ~{step.etaMin} {t('common.min')}
      </AppText>
    );
  }
  return null;
}

/** Timpul până la închiderea porții; sub 30 de minute bannerul devine roșu. */
// Bannerul primește poarta ca element copil, doar când banda cu biletul nu e afișată (tabletă landscape)
function GateBanner({ flight, from, now, walkMin, children }: { flight: Flight; from: Airport; now: Date; walkMin: number; children?: ReactNode }) {
  const t = useT();
  const language = useLanguage();
  const { type } = useLayout();
  const minutes = minutesBetween(now, flight.gateCloseUtc);
  const closed = minutes <= 0;
  const urgent = !closed && minutes < URGENT_GATE_MIN;
  const tone = closed || urgent ? colors.danger : colors.text;
  return (
    <Glass
      style={[styles.banner, (urgent || closed) && styles.bannerUrgent]}
      accessible
      accessibilityLiveRegion={urgent ? 'polite' : 'none'}
      accessibilityLabel={closed ? t('journey.gateClosed') : `${t('journey.gateClosesIn')} ${formatDuration(minutes, language)}. ${t('journey.gate')} ${flight.gate}`}
    >
      <View style={styles.flex}>
        <AppText variant="label" color={urgent || closed ? colors.danger : colors.text2}>
          {closed ? t('journey.gateClosed') : t('journey.gateClosesIn')}
        </AppText>
        {!closed && (
          <AppText variant="countdown" color={tone} tabular numberOfLines={1} adjustsFontSizeToFit style={{ fontSize: type.countdown.fontSize }}>
            {formatDuration(minutes, language)}
          </AppText>
        )}
        <AppText variant="caption" color={urgent ? colors.text : colors.text2}>
          {urgent
            ? t('journey.hurry', { walk: walkMin })
            : t('journey.gateClosesAt', { time: formatLocalTime(flight.gateCloseUtc, from.utcOffsetMin), boarding: formatLocalTime(flight.boardingUtc, from.utcOffsetMin) })}
        </AppText>
      </View>
      {children}
    </Glass>
  );
}

function GateNumber({ gate }: { gate: string }) {
  const t = useT();
  return (
    <View style={styles.gate}>
      <AppText variant="label">{t('journey.gate')}</AppText>
      <AppText variant="countdown" color={colors.accentText}>
        {gate}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  banner: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg, paddingHorizontal: spacing.lg, paddingVertical: spacing.lg },
  bannerUrgent: { backgroundColor: colors.dangerGlass, borderColor: colors.danger, borderWidth: 1.5 },
  gate: { alignItems: 'center', paddingLeft: spacing.lg, borderLeftWidth: 1, borderLeftColor: colors.line },
  timeline: { paddingHorizontal: spacing.lg, paddingTop: spacing.md, paddingBottom: spacing.xs },
  prep: { marginTop: spacing.sm, padding: spacing.md, borderRadius: 18, backgroundColor: colors.tilePlain, gap: 7 },
  prepRow: { flexDirection: 'row', gap: spacing.sm, alignItems: 'flex-start' },
  // Unul sub altul, pe toată lățimea: încap și textele lungi, iar acțiunea principală e prima
  prepActions: { gap: spacing.sm, marginTop: spacing.xs },
  allDone: { padding: spacing.lg, gap: spacing.md, alignItems: 'center' },
  tabletContent: { gap: spacing.md },
  columns: { flex: 1, flexDirection: 'row', gap: spacing.lg },
  leftColumn: { width: 380, flexGrow: 0 },
  // Spațiu jos ca butoanele pasului curent să nu stea lipite de marginea ecranului
  leftContent: { gap: spacing.md, paddingBottom: spacing.xxl },
  mapColumn: { flex: 1 },
});

