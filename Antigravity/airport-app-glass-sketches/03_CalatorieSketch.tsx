/**
 * 03_CalatorieSketch.tsx
 * "Journey / Călătorie" — Main timeline screen showing passenger progress through the airport.
 *
 * AirportApp · Aeroportul Craiova
 * React Native 0.88 · TypeScript
 *
 * KINETIC SPECS (animation comments throughout):
 *   - Hero countdown: slot-machine spring every 60s
 *   - Active step card: height spring expand 320ms
 *   - Checklist items: stagger fade-in 60ms each
 *   - Active node: pulsing glow ring (scale 1.0→1.18, 1400ms loop)
 *   - All pressables: spring scale 0.97 on press
 *   - Entrance: staggered fade-up for timeline rows, 80ms offset
 */

import React from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Pressable,
  Dimensions,
  type ViewStyle,
  type TextStyle,
} from 'react-native';
import Svg, { Defs, LinearGradient, Stop, Rect, Line } from 'react-native-svg';

// ─── Types ────────────────────────────────────────────────────────────────────

type StepStatus = 'completed' | 'skipped' | 'active' | 'upcoming';

interface TimelineStep {
  id: string;
  title: string;
  status: StepStatus;
  time?: string;
  durationBadge?: string;
  subtitle?: string;
  badge?: { label: string; style: 'green' | 'gray' | 'blue' };
  expandedDetail?: boolean;
}

interface MetricColumn {
  label: string;
  value: string;
}

// ─── Constants ────────────────────────────────────────────────────────────────

const { width: SCREEN_W } = Dimensions.get('window');

const NODE_SIZE = 24;
const NODE_ACTIVE_RING = 8;
const CONNECTOR_WIDTH = 2;
const TIMELINE_LEFT_MARGIN = 40;

// ─── Mock Data ────────────────────────────────────────────────────────────────

const FLIGHT = {
  code: 'W6 3541',
  from: 'CRA',
  to: 'LTN',
  gate: '3',
  seat: '14C',
  departure: '10:40',
  boardingStart: '10:00',
  boardingEnd: '10:25',
  boardingGroup: 2,
};

const DEMO_CLOCK = '08:22';
const MINUTES_TO_BOARDING = 84;

const METRICS: MetricColumn[] = [
  { label: 'LOC', value: '14C' },
  { label: 'POARTĂ', value: '3' },
  { label: 'ÎMBARCARE', value: '10:00' },
];

const TIMELINE_STEPS: TimelineStep[] = [
  {
    id: 'arrive',
    title: 'Ajungi la aeroport',
    status: 'completed',
    time: '07:30',
    subtitle: 'Sosit',
  },
  {
    id: 'checkin',
    title: 'Check-in / Bag drop',
    status: 'skipped',
    badge: { label: 'SĂRIT', style: 'gray' },
    subtitle: 'Check-in online efectuat',
  },
  {
    id: 'security',
    title: 'Securitate',
    status: 'completed',
    durationBadge: '~8 min',
    subtitle: 'Trecut cu succes',
  },
  {
    id: 'passport',
    title: 'Control pașapoarte',
    status: 'active',
    subtitle: 'Acum · ~15 min estimat',
    expandedDetail: true,
  },
  {
    id: 'gate',
    title: 'Poarta 3',
    status: 'upcoming',
    subtitle: '~5 min mers pe jos',
  },
  {
    id: 'boarding',
    title: 'Îmbarcare',
    status: 'upcoming',
    time: '10:00 – 10:25',
    subtitle: `Loc ${FLIGHT.seat} · Grupă ${FLIGHT.boardingGroup}`,
  },
];

const CHECKLIST_ITEMS: { label: string; checked: boolean }[] = [
  { label: 'Pașaport / Carte de identitate', checked: true },
  { label: 'Boarding pass (digital sau tipărit)', checked: true },
  { label: 'Documente suplimentare (dacă e cazul)', checked: false },
];

// ─── Helpers ──────────────────────────────────────────────────────────────────

const nodeColor = (status: StepStatus): string => {
  switch (status) {
    case 'completed':
      return '#059669';
    case 'active':
      return '#2E5BFF';
    case 'skipped':
      return '#CBD5E1';
    case 'upcoming':
    default:
      return '#E2E8F0';
  }
};

// ─── Sub-components ───────────────────────────────────────────────────────────

/** Full-screen atmospheric sky & dawn gradient canvas */
const AtmosphericBackground: React.FC = () => (
  <View style={StyleSheet.absoluteFill} pointerEvents="none">
    <Svg width="100%" height="100%" style={StyleSheet.absoluteFill}>
      <Defs>
        <LinearGradient id="skyDawn" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#0F172A" stopOpacity={1} />
          <Stop offset="0.25" stopColor="#1E3A5F" stopOpacity={1} />
          <Stop offset="0.52" stopColor="#3B82F6" stopOpacity={0.6} />
          <Stop offset="0.76" stopColor="#F9A825" stopOpacity={0.35} />
          <Stop offset="1" stopColor="#FDE68A" stopOpacity={0.22} />
        </LinearGradient>
      </Defs>
      <Rect x="0" y="0" width="100%" height="100%" fill="url(#skyDawn)" />
    </Svg>
  </View>
);

/** Compact sticky flight header pill */
const CompactFlightHeaderPill: React.FC = () => (
  // KINETIC: fade-down entrance 200ms on mount
  <View style={styles.headerPill}>
    <Text style={styles.headerPillText}>
      ✈{'  '}
      {FLIGHT.from} → {FLIGHT.to} · {FLIGHT.code}{'  |  '}Poarta {FLIGHT.gate}{'  |  '}Decolare{' '}
      {FLIGHT.departure}
    </Text>
  </View>
);

/** Emerald / gray / blue status badge pill */
const StatusBadge: React.FC<{ label: string; style: 'green' | 'gray' | 'blue' }> = ({
  label,
  style: badgeStyle,
}) => {
  const bgMap: Record<string, string> = {
    green: 'rgba(16, 185, 129, 0.14)',
    gray: 'rgba(148, 163, 184, 0.18)',
    blue: 'rgba(46, 91, 255, 0.12)',
  };
  const fgMap: Record<string, string> = {
    green: '#059669',
    gray: '#94A3B8',
    blue: '#2E5BFF',
  };
  return (
    <View style={[styles.badge, { backgroundColor: bgMap[badgeStyle] }]}>
      <Text style={[styles.badgeText, { color: fgMap[badgeStyle] }]}>{label}</Text>
    </View>
  );
};

/** Hero countdown card — centerpiece inspired by Flo reference */
const HeroCountdownCard: React.FC = () => (
  <View style={styles.heroCard}>
    {/* Atmospheric backdrop art — subtle sky/wing silhouette */}
    <View style={styles.heroAtmosphericBand} pointerEvents="none">
      <Svg width="100%" height="100%" style={StyleSheet.absoluteFill}>
        <Defs>
          <LinearGradient id="heroAtmo" x1="0" y1="0" x2="1" y2="0.6">
            <Stop offset="0" stopColor="#93C5FD" stopOpacity={0.1} />
            <Stop offset="0.5" stopColor="#BFDBFE" stopOpacity={0.08} />
            <Stop offset="1" stopColor="#DBEAFE" stopOpacity={0.04} />
          </LinearGradient>
        </Defs>
        <Rect x="0" y="0" width="100%" height="100%" fill="url(#heroAtmo)" rx={32} />
      </Svg>
    </View>

    {/* Top row: label + status badge */}
    <View style={styles.heroTopRow}>
      <Text style={styles.microLabel}>PÂNĂ LA ÎMBARCARE</Text>
      <StatusBadge label="LA TIMP" style="green" />
    </View>

    {/* Hero number */}
    {/* KINETIC: Hero number counts down every 60s with slot-machine spring animation */}
    <View style={styles.heroNumberRow}>
      <Text style={styles.heroNumber}>{MINUTES_TO_BOARDING}</Text>
      <Text style={styles.heroUnit}>min</Text>
    </View>

    {/* Nested metrics strip — GlassSubCard */}
    <View style={styles.metricsStrip}>
      {METRICS.map((m, i) => (
        <React.Fragment key={m.label}>
          {i > 0 && <View style={styles.metricDivider} />}
          <View style={styles.metricColumn}>
            <Text style={styles.microLabel}>{m.label}</Text>
            <Text style={styles.metricValue}>{m.value}</Text>
          </View>
        </React.Fragment>
      ))}
    </View>
  </View>
);

/** Timeline node circle */
const TimelineNode: React.FC<{ status: StepStatus }> = ({ status }) => {
  const isActive = status === 'active';
  const isCompleted = status === 'completed';

  return (
    <View style={styles.nodeContainer}>
      {/* KINETIC: Active node pulsing glow ring — scale 1.0→1.18, 1400ms loop, easing ease-in-out */}
      {isActive && <View style={styles.nodeActiveRing} />}
      <View
        style={[
          styles.nodeCircle,
          { backgroundColor: nodeColor(status) },
          isActive && styles.nodeCircleActive,
        ]}
      >
        {isCompleted && <Text style={styles.nodeCheck}>✓</Text>}
        {status === 'skipped' && <Text style={styles.nodeSkipDash}>–</Text>}
      </View>
    </View>
  );
};

/** Timeline connector line segment */
const TimelineConnector: React.FC<{ status: StepStatus; isLast: boolean }> = ({
  status,
  isLast,
}) => {
  if (isLast) return null;

  if (status === 'upcoming' || status === 'skipped') {
    return (
      <View style={styles.connectorContainer}>
        <Svg width={CONNECTOR_WIDTH} height="100%">
          <Line
            x1={CONNECTOR_WIDTH / 2}
            y1={0}
            x2={CONNECTOR_WIDTH / 2}
            y2="100%"
            stroke="rgba(148, 163, 184, 0.3)"
            strokeWidth={CONNECTOR_WIDTH}
            strokeDasharray="6,4"
          />
        </Svg>
      </View>
    );
  }

  const gradientId = status === 'active' ? 'connActive' : 'connCompleted';
  const colors =
    status === 'active'
      ? { start: '#2E5BFF', end: '#6366F1' }
      : { start: '#059669', end: '#10B981' };

  return (
    <View style={styles.connectorContainer}>
      <Svg width={CONNECTOR_WIDTH} height="100%">
        <Defs>
          <LinearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={colors.start} />
            <Stop offset="1" stopColor={colors.end} />
          </LinearGradient>
        </Defs>
        <Rect
          x={0}
          y={0}
          width={CONNECTOR_WIDTH}
          height="100%"
          fill={`url(#${gradientId})`}
          rx={1}
        />
      </Svg>
    </View>
  );
};

/** Expanded detail card for the active passport-control step */
const ActiveStepDetailCard: React.FC = () => (
  // KINETIC: Active step card expands with height spring 320ms, checklist items stagger fade-in 60ms
  <View style={styles.expandedCard}>
    <Text style={styles.expandedSectionTitle}>PREGĂTEȘTE</Text>
    {CHECKLIST_ITEMS.map((item, idx) => (
      <View key={idx} style={styles.checklistRow}>
        <Text style={styles.checklistIcon}>{item.checked ? '✓' : '○'}</Text>
        <Text
          style={[
            styles.checklistLabel,
            !item.checked && styles.checklistLabelUnchecked,
          ]}
        >
          {item.label}
        </Text>
      </View>
    ))}
    <View style={styles.expandedButtons}>
      {/* KINETIC: spring scale 0.97 on press */}
      <Pressable style={styles.btnPrimary}>
        <Text style={styles.btnPrimaryText}>✓ Gata, am trecut</Text>
      </Pressable>
      <Pressable style={styles.btnSecondary}>
        <Text style={styles.btnSecondaryText}>🗺 Arată pe hartă</Text>
      </Pressable>
    </View>
  </View>
);

/** A single timeline step row */
const TimelineStepRow: React.FC<{
  step: TimelineStep;
  isLast: boolean;
}> = ({ step, isLast }) => {
  const isSkipped = step.status === 'skipped';

  return (
    // KINETIC: staggered fade-up entrance per row, 80ms offset
    <View style={styles.stepRow}>
      {/* Left rail: node + connector */}
      <View style={styles.stepRail}>
        <TimelineNode status={step.status} />
        <TimelineConnector status={step.status} isLast={isLast} />
      </View>

      {/* Right content */}
      <View style={styles.stepContent}>
        <View style={styles.stepHeader}>
          <Text
            style={[
              styles.stepTitle,
              isSkipped && styles.stepTitleSkipped,
            ]}
          >
            {step.title}
          </Text>
          {step.time && <Text style={styles.stepTime}>{step.time}</Text>}
          {step.durationBadge && (
            <StatusBadge label={step.durationBadge} style="green" />
          )}
          {step.badge && (
            <StatusBadge label={step.badge.label} style={step.badge.style} />
          )}
        </View>

        {step.subtitle && (
          <Text
            style={[
              styles.stepSubtitle,
              step.status === 'active' && styles.stepSubtitleActive,
            ]}
          >
            {step.subtitle}
          </Text>
        )}

        {/* "Arată pe hartă" link for upcoming gate step */}
        {step.id === 'gate' && (
          <Pressable style={styles.mapLinkPressable}>
            {/* KINETIC: spring scale 0.97 on press */}
            <Text style={styles.mapLinkText}>Arată pe hartă</Text>
          </Pressable>
        )}

        {/* Expanded detail for active step */}
        {step.expandedDetail && <ActiveStepDetailCard />}

        {/* Spacing at bottom of each step for connector room */}
        <View style={styles.stepBottomSpacer} />
      </View>
    </View>
  );
};

// ─── Main Screen ──────────────────────────────────────────────────────────────

const CalatorieScreen: React.FC = () => {
  return (
    <View style={styles.root}>
      <AtmosphericBackground />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Compact Flight Header Pill */}
        <CompactFlightHeaderPill />

        {/* Hero Countdown Card */}
        <HeroCountdownCard />

        {/* Journey Timeline */}
        <View style={styles.timelineContainer}>
          <Text style={styles.timelineSectionLabel}>PARCURSUL TĂU</Text>
          {TIMELINE_STEPS.map((step, index) => (
            <TimelineStepRow
              key={step.id}
              step={step}
              isLast={index === TIMELINE_STEPS.length - 1}
            />
          ))}
        </View>

        {/* Bottom spacing for FloatingGlassTabBar clearance */}
        <View style={styles.bottomSpacer} />
      </ScrollView>
    </View>
  );
};

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  // ── Root & Scroll ─────────────────────────────
  root: {
    flex: 1,
    backgroundColor: '#0F172A',
  } as ViewStyle,
  scroll: {
    flex: 1,
  } as ViewStyle,
  scrollContent: {
    paddingTop: 56,
    paddingHorizontal: 18,
    paddingBottom: 32,
  } as ViewStyle,

  // ── Header Pill ───────────────────────────────
  headerPill: {
    alignSelf: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.14)',
    borderRadius: 999,
    paddingHorizontal: 18,
    paddingVertical: 8,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.18)',
  } as ViewStyle,
  headerPillText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 0.4,
  } as TextStyle,

  // ── Status Badge (pill) ───────────────────────
  badge: {
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 3,
  } as ViewStyle,
  badgeText: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.6,
  } as TextStyle,

  // ── Hero Countdown Card ───────────────────────
  heroCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.62)',
    borderRadius: 32,
    padding: 24,
    marginBottom: 24,
    overflow: 'hidden',
    // Specular borders
    borderWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.85)',
    borderLeftColor: 'rgba(255, 255, 255, 0.72)',
    borderBottomColor: 'rgba(255, 255, 255, 0.25)',
    borderRightColor: 'rgba(255, 255, 255, 0.30)',
    // Indigo-tinted shadow
    shadowColor: '#2E5BFF',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.18,
    shadowRadius: 28,
    elevation: 12,
  } as ViewStyle,
  heroAtmosphericBand: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 32,
    opacity: 1,
  } as ViewStyle,
  heroTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  } as ViewStyle,
  heroNumberRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginBottom: 20,
  } as ViewStyle,
  heroNumber: {
    fontSize: 52,
    fontWeight: '800',
    color: '#0F172A',
    lineHeight: 58,
  } as TextStyle,
  heroUnit: {
    fontSize: 24,
    fontWeight: '400',
    color: '#64748B',
    marginLeft: 6,
  } as TextStyle,

  // ── Metrics Strip (GlassSubCard) ──────────────
  metricsStrip: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255, 255, 255, 0.45)',
    borderRadius: 20,
    paddingVertical: 14,
    paddingHorizontal: 8,
    borderWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.70)',
    borderLeftColor: 'rgba(255, 255, 255, 0.55)',
    borderBottomColor: 'rgba(255, 255, 255, 0.15)',
    borderRightColor: 'rgba(255, 255, 255, 0.18)',
  } as ViewStyle,
  metricColumn: {
    flex: 1,
    alignItems: 'center',
  } as ViewStyle,
  metricDivider: {
    width: 1,
    backgroundColor: 'rgba(148, 163, 184, 0.22)',
    marginVertical: 2,
  } as ViewStyle,
  metricValue: {
    fontSize: 18,
    fontWeight: '700',
    color: '#0F172A',
    marginTop: 4,
  } as TextStyle,

  // ── Micro Label (shared) ──────────────────────
  microLabel: {
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 0.8,
    color: '#64748B',
    textTransform: 'uppercase',
  } as TextStyle,

  // ── Timeline Container ────────────────────────
  timelineContainer: {
    marginTop: 4,
  } as ViewStyle,
  timelineSectionLabel: {
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 0.8,
    color: 'rgba(255, 255, 255, 0.55)',
    textTransform: 'uppercase',
    marginBottom: 16,
    marginLeft: 4,
  } as TextStyle,

  // ── Step Row ──────────────────────────────────
  stepRow: {
    flexDirection: 'row',
    minHeight: 72,
  } as ViewStyle,
  stepRail: {
    width: TIMELINE_LEFT_MARGIN,
    alignItems: 'center',
  } as ViewStyle,
  stepContent: {
    flex: 1,
    paddingLeft: 12,
    paddingTop: 0,
  } as ViewStyle,
  stepHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
    minHeight: NODE_SIZE,
  } as ViewStyle,
  stepTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#FFFFFF',
    flexShrink: 1,
  } as TextStyle,
  stepTitleSkipped: {
    color: '#94A3B8',
    textDecorationLine: 'line-through',
  } as TextStyle,
  stepTime: {
    fontSize: 13,
    fontWeight: '500',
    color: 'rgba(255, 255, 255, 0.55)',
  } as TextStyle,
  stepSubtitle: {
    fontSize: 13,
    fontWeight: '400',
    color: 'rgba(255, 255, 255, 0.48)',
    marginTop: 4,
  } as TextStyle,
  stepSubtitleActive: {
    color: 'rgba(200, 220, 255, 0.75)',
  } as TextStyle,
  stepBottomSpacer: {
    height: 18,
  } as ViewStyle,

  // ── Map Link ──────────────────────────────────
  mapLinkPressable: {
    marginTop: 6,
  } as ViewStyle,
  mapLinkText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#6366F1',
  } as TextStyle,

  // ── Node ──────────────────────────────────────
  nodeContainer: {
    width: NODE_SIZE + NODE_ACTIVE_RING * 2,
    height: NODE_SIZE + NODE_ACTIVE_RING * 2,
    alignItems: 'center',
    justifyContent: 'center',
  } as ViewStyle,
  nodeCircle: {
    width: NODE_SIZE,
    height: NODE_SIZE,
    borderRadius: NODE_SIZE / 2,
    alignItems: 'center',
    justifyContent: 'center',
  } as ViewStyle,
  nodeCircleActive: {
    shadowColor: '#2E5BFF',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.55,
    shadowRadius: 12,
    elevation: 8,
  } as ViewStyle,
  nodeActiveRing: {
    position: 'absolute',
    width: NODE_SIZE + NODE_ACTIVE_RING * 2,
    height: NODE_SIZE + NODE_ACTIVE_RING * 2,
    borderRadius: (NODE_SIZE + NODE_ACTIVE_RING * 2) / 2,
    borderWidth: 2,
    borderColor: 'rgba(46, 91, 255, 0.28)',
    // KINETIC: pulsing scale 1.0→1.18, 1400ms loop, easing ease-in-out
  } as ViewStyle,
  nodeCheck: {
    fontSize: 13,
    fontWeight: '800',
    color: '#FFFFFF',
    lineHeight: 16,
  } as TextStyle,
  nodeSkipDash: {
    fontSize: 14,
    fontWeight: '700',
    color: '#94A3B8',
    lineHeight: 17,
  } as TextStyle,

  // ── Connector ─────────────────────────────────
  connectorContainer: {
    flex: 1,
    width: CONNECTOR_WIDTH,
    alignSelf: 'center',
    minHeight: 28,
  } as ViewStyle,

  // ── Expanded Detail Card ──────────────────────
  expandedCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.62)',
    borderRadius: 20,
    padding: 16,
    marginTop: 12,
    borderWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.80)',
    borderLeftColor: 'rgba(255, 255, 255, 0.65)',
    borderBottomColor: 'rgba(255, 255, 255, 0.20)',
    borderRightColor: 'rgba(255, 255, 255, 0.22)',
    shadowColor: '#2E5BFF',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.10,
    shadowRadius: 16,
    elevation: 6,
  } as ViewStyle,
  expandedSectionTitle: {
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 0.8,
    color: '#64748B',
    textTransform: 'uppercase',
    marginBottom: 12,
  } as TextStyle,

  // ── Checklist ─────────────────────────────────
  checklistRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 10,
    gap: 8,
  } as ViewStyle,
  checklistIcon: {
    fontSize: 15,
    fontWeight: '700',
    color: '#059669',
    width: 20,
    textAlign: 'center',
  } as TextStyle,
  checklistLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: '#1E293B',
    flex: 1,
    lineHeight: 20,
  } as TextStyle,
  checklistLabelUnchecked: {
    color: '#94A3B8',
  } as TextStyle,

  // ── Expanded Buttons ──────────────────────────
  expandedButtons: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 14,
  } as ViewStyle,
  btnPrimary: {
    flex: 1,
    borderRadius: 999,
    paddingVertical: 12,
    paddingHorizontal: 16,
    alignItems: 'center',
    justifyContent: 'center',
    // Primary CTA gradient simulated as solid mid-tone (gradient applied at render via SVG overlay in production)
    backgroundColor: '#4F5BFF',
    // Glowing shadow
    shadowColor: '#6366F1',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 6,
    // KINETIC: spring scale 0.97 on press
  } as ViewStyle,
  btnPrimaryText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
  } as TextStyle,
  btnSecondary: {
    flex: 1,
    borderRadius: 999,
    paddingVertical: 12,
    paddingHorizontal: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.45)',
    borderWidth: 1,
    borderColor: 'rgba(148, 163, 184, 0.25)',
    // KINETIC: spring scale 0.97 on press
  } as ViewStyle,
  btnSecondaryText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#334155',
  } as TextStyle,

  // ── Bottom Spacer (TabBar clearance) ──────────
  bottomSpacer: {
    height: 100,
  } as ViewStyle,
});

// ─── Export ───────────────────────────────────────────────────────────────────

export default CalatorieScreen;
export { CalatorieScreen };
